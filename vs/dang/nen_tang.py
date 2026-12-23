"""Nối Facebook Page và YouTube bằng API chính thức: hẹn giờ đăng, lấy số liệu, dò bài đã đăng.

TikTok không có ở đây: TikTok không duyệt công cụ chỉ để đăng lên tài khoản của chính mình
(developers.tiktok.com/doc/content-sharing-guidelines), app chưa duyệt thì video bị khóa riêng tư.

Khóa truy cập lưu ngoài thư mục dự án (%LOCALAPPDATA%\\VideoSkills) để không lọt vào git hay file zip chia sẻ."""
import base64
import datetime as dt
import hashlib
import json
import os
import re
import secrets
import threading
import time
from pathlib import Path
from urllib.parse import urlencode

import requests

APPDATA = Path(os.environ.get("LOCALAPPDATA") or Path.home()) / "VideoSkills"
GRAPH = "https://graph.facebook.com/v27.0"
YT = "https://www.googleapis.com/youtube/v3"
YT_SCOPES = " ".join("https://www.googleapis.com/auth/" + s for s in
                     ("youtube.upload", "youtube.readonly", "yt-analytics.readonly"))
FB_MAX_S = 90
FB_MIN_AHEAD = dt.timedelta(minutes=15)   # Facebook yêu cầu > 10 phút, chừa thời gian tải lên
FB_MAX_AHEAD = dt.timedelta(days=28)      # Facebook cho tối đa 29 ngày


class LoiNenTang(Exception):
    """Lỗi có lời giải thích cho người dùng. chac=False: không chắc bài đã lên hay chưa."""

    def __init__(self, msg, chac=True):
        super().__init__(msg)
        self.chac = chac


class KetNoi:
    """Khóa truy cập các nền tảng."""

    def __init__(self, path: Path | None = None):
        self.path = path or APPDATA / "ket-noi.json"
        self.lock = threading.RLock()
        self.data = {"facebook": {"pages": {}}, "youtube": {"channels": {}}}
        if self.path.exists():
            self.data.update(json.loads(self.path.read_text("utf-8")))

    def save(self):
        with self.lock:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            tmp = self.path.with_suffix(".tmp")
            tmp.write_text(json.dumps(self.data, ensure_ascii=False, indent=1), "utf-8")
            tmp.replace(self.path)

    def public(self) -> dict:
        """Phần được phép gửi ra giao diện (không có khóa)."""
        fb, yt = self.data["facebook"], self.data["youtube"]
        return {"fb_pages": [{"id": i, "name": p["name"]} for i, p in fb["pages"].items()],
                "yt_channels": [{"id": i, "name": c["name"]} for i, c in yt["channels"].items()],
                "yt_client": bool(yt.get("client_id"))}


def _json(r: requests.Response, chac=True) -> dict:
    try:
        d = r.json()
    except ValueError:
        d = {}
    if r.ok and "error" not in d:
        return d
    e = d.get("error") or {}
    msg = (e.get("error_user_msg") or e.get("message") or d.get("error_description")) if isinstance(e, dict) \
        else d.get("error_description") or e
    # 5xx: máy chủ có thể đã nhận yêu cầu rồi mới lỗi
    raise LoiNenTang(f"{msg or 'Nền tảng báo lỗi'} (mã {r.status_code})", chac=chac or r.status_code < 500)


def _call(method, url, chac=True, **kw) -> dict:
    """chac=False cho bước tạo bài: mất mạng lúc này thì không biết bài đã lên hay chưa."""
    kw.setdefault("timeout", 60)
    try:
        r = requests.request(method, url, **kw)
    except requests.RequestException as e:
        # không đưa nguyên văn lỗi ra ngoài: có thể chứa địa chỉ kèm khóa truy cập
        raise LoiNenTang(f"Không kết nối được tới nền tảng ({type(e).__name__})", chac=chac) from None
    return _json(r, chac)


# ---------------- Facebook ----------------
def fb_connect(kn: KetNoi, app_id: str, secret: str, token: str) -> int:
    """Đổi token ngắn hạn → dài hạn, lấy token từng Page mình quản lý."""
    long = _call("GET", f"{GRAPH}/oauth/access_token", params={
        "grant_type": "fb_exchange_token", "client_id": app_id, "client_secret": secret, "fb_exchange_token": token})
    pages, after = {}, None
    while True:
        q = {"fields": "id,name,access_token", "limit": 100, "access_token": long["access_token"]}
        if after:
            q["after"] = after
        d = _call("GET", f"{GRAPH}/me/accounts", params=q)
        pages.update({p["id"]: {"name": p["name"], "token": p["access_token"]}
                      for p in d.get("data", []) if p.get("access_token")})
        after = d.get("paging", {}).get("cursors", {}).get("after") if d.get("paging", {}).get("next") else None
        if not after:
            break
    if not pages:
        raise LoiNenTang("Không thấy Page nào. Khi tạo token hãy chọn đủ các Page và đủ 5 quyền trong hướng dẫn.")
    kn.data["facebook"]["pages"].update(pages)
    kn.save()
    return len(pages)


def _page(kn, ch) -> dict:
    p = kn.data["facebook"]["pages"].get(ch["fb_page_id"])
    if not p:
        raise LoiNenTang("Kênh chưa nối Page Facebook")
    return p


def check(platform: str, ch: dict, post: dict) -> str:
    """Lý do không tự đăng được (chuỗi rỗng = đăng được)."""
    if not post["video"]:
        return "Thư mục chưa có file video"
    if platform == "facebook":
        if not ch["fb_page_id"]:
            return "Kênh chưa nối Page Facebook"
        if not post["text"]["facebook"]:
            return "Thiếu mo-ta-facebook.txt"
        if not post["duration"]:
            return "Không đọc được độ dài video"
        if not 3 <= post["duration"] <= FB_MAX_S:
            return f"Video dài {post['duration']:.0f} giây, API Facebook chỉ nhận Reels 3–90 giây. Đăng tay trong Business Suite"
        return ""
    if platform == "youtube":
        if not ch["yt_channel_id"]:
            return "Kênh chưa nối YouTube"
        if not post["text"]["youtube_title"]:
            return "Thiếu mo-ta-youtube.txt"
        if len(post["text"]["youtube_title"]) > 100:
            return "Tiêu đề YouTube dài quá 100 ký tự"
        if ch["tre_em"] is None:
            return "Chưa chọn kênh có dành cho trẻ em hay không (trang Kênh & kết nối)"
        return ""
    return "TikTok phải đăng tay"


def fb_publish(kn, ch, post, when: dt.datetime | None, on_id) -> dict:
    """Đăng/hẹn giờ một Reel. on_id(mã) được gọi ngay khi Facebook cấp mã video."""
    page = _page(kn, ch)
    pid, tok = ch["fb_page_id"], page["token"]
    start = _call("POST", f"{GRAPH}/{pid}/video_reels", data={"upload_phase": "start", "access_token": tok})
    vid = str(start["video_id"])
    on_id(vid)
    size = Path(post["video"]).stat().st_size
    with open(post["video"], "rb") as f:
        _call("POST", f"https://rupload.facebook.com/video-upload/v27.0/{vid}", data=f, timeout=(30, 600), headers={
            "Authorization": f"OAuth {tok}", "offset": "0", "file_size": str(size),
            "Content-Type": "application/octet-stream"})
    data = {"access_token": tok, "video_id": vid, "upload_phase": "finish", "description": post["text"]["facebook"],
            "video_state": "SCHEDULED" if when else "PUBLISHED"}
    if when:
        data["scheduled_publish_time"] = int(when.timestamp())
    if ch["nhan_ai"]:
        data["is_ai_generated"] = "true"
    _call("POST", f"{GRAPH}/{pid}/video_reels", data=data, chac=False)
    return {"id": vid, "url": f"https://www.facebook.com/reel/{vid}"}


def fb_is_live(kn, ch, vid) -> bool:
    d = _call("GET", f"{GRAPH}/{vid}", params={"fields": "status", "access_token": _page(kn, ch)["token"]})
    return d.get("status", {}).get("publishing_phase", {}).get("status") == "complete"


def fb_list(kn, ch) -> list[dict]:
    """Các Reel đã đăng trên Page: [{id, url, text}]."""
    out, after = [], None
    while len(out) < 300:
        q = {"fields": "id,description,permalink_url", "limit": 50, "access_token": _page(kn, ch)["token"]}
        if after:
            q["after"] = after
        d = _call("GET", f"{GRAPH}/{ch['fb_page_id']}/video_reels", params=q)
        out += [{"id": str(v["id"]), "url": f"https://www.facebook.com/reel/{v['id']}",
                 "text": v.get("description", "")} for v in d.get("data", [])]
        after = d.get("paging", {}).get("cursors", {}).get("after") if d.get("paging", {}).get("next") else None
        if not after:
            break
    return out


def fb_stats(kn, ch, items: list[tuple[str, float | None]]) -> dict[str, dict]:
    """items: [(mã video, độ dài giây)] → {mã: số liệu}. Lỗi từng video thì bỏ qua video đó, lỗi hết thì báo."""
    tok, out, err = _page(kn, ch)["token"], {}, None
    for vid, dur in items:
        try:
            d = _call("GET", f"{GRAPH}/{vid}/video_insights", params={"access_token": tok})
        except LoiNenTang as e:
            err = e
            continue
        m = {x["name"]: x["values"][-1].get("value") for x in d.get("data", []) if x.get("values")}
        social = m.get("post_video_social_actions") or {}
        likes = m.get("post_video_likes_by_reaction_type")
        avg = m.get("post_video_avg_time_watched")
        views = m.get("fb_reels_total_plays", m.get("blue_reels_play_count"))
        fol = m.get("post_video_followers")
        out[vid] = {"views": views,
                    "likes": sum(likes.values()) if isinstance(likes, dict) else likes,
                    "comments": social.get("COMMENT", 0) if m else None, "shares": social.get("SHARE", 0) if m else None,
                    "follows": fol if isinstance(fol, (int, float)) else None,
                    "retention": round(avg / 10 / dur, 1) if avg is not None and dur else None}
    if err and not out:
        raise err
    return out


# ---------------- YouTube ----------------
_pending: dict[str, dict] = {}   # state → {kênh, verifier}


def yt_auth_url(kn, channel: str, redirect: str) -> str:
    cid = kn.data["youtube"].get("client_id")
    if not cid:
        raise LoiNenTang("Chưa nhập Client ID của Google")
    st, ver = secrets.token_urlsafe(24), secrets.token_urlsafe(48)
    _pending[st] = {"channel": channel, "verifier": ver, "redirect": redirect}
    ch = base64.urlsafe_b64encode(hashlib.sha256(ver.encode()).digest()).rstrip(b"=").decode()
    return "https://accounts.google.com/o/oauth2/v2/auth?" + urlencode({
        "client_id": cid, "redirect_uri": redirect, "response_type": "code", "scope": YT_SCOPES, "state": st,
        "access_type": "offline", "prompt": "consent select_account", "code_challenge": ch, "code_challenge_method": "S256"})


def yt_finish(kn, state: str, code: str) -> tuple[str, str, str]:
    """→ (tên kênh trong tool, mã kênh YouTube, tên kênh YouTube)."""
    p = _pending.pop(state, None)
    if not p:
        raise LoiNenTang("Phiên nối đã hết hạn, hãy bấm nối lại")
    y = kn.data["youtube"]
    t = _call("POST", "https://oauth2.googleapis.com/token", data={
        "client_id": y["client_id"], "client_secret": y["client_secret"], "code": code, "code_verifier": p["verifier"],
        "grant_type": "authorization_code", "redirect_uri": p["redirect"]})
    if not t.get("refresh_token"):
        raise LoiNenTang("Google không cấp khóa lâu dài, hãy bấm nối lại")
    items = _call("GET", f"{YT}/channels", params={"part": "snippet", "mine": "true"},
                  headers={"Authorization": f"Bearer {t['access_token']}"}).get("items")
    if not items:
        raise LoiNenTang("Tài khoản vừa chọn không có kênh YouTube nào")
    cid, name = items[0]["id"], items[0]["snippet"]["title"]
    y["channels"][cid] = {"name": name, "refresh": t["refresh_token"]}
    kn.save()
    return p["channel"], cid, name


_access: dict[str, tuple[str, float]] = {}


def _yt_head(kn, ch) -> dict:
    cid = ch["yt_channel_id"]
    c = kn.data["youtube"]["channels"].get(cid)
    if not c:
        raise LoiNenTang("Kênh chưa nối YouTube")
    tok, exp = _access.get(cid, ("", 0))
    if time.time() > exp - 300:
        y = kn.data["youtube"]
        try:
            t = _call("POST", "https://oauth2.googleapis.com/token", data={
                "client_id": y["client_id"], "client_secret": y["client_secret"], "refresh_token": c["refresh"],
                "grant_type": "refresh_token"})
        except LoiNenTang as e:
            raise LoiNenTang(f"YouTube cần nối lại kênh này: {e}") from None
        tok = t["access_token"]
        _access[cid] = (tok, time.time() + t.get("expires_in", 3600))
    return {"Authorization": f"Bearer {tok}"}


def yt_publish(kn, ch, post, when: dt.datetime | None, on_id) -> dict:
    head = _yt_head(kn, ch)
    title = re.sub(r"[<>]", "", post["text"]["youtube_title"])
    desc = re.sub(r"[<>]", "", post["text"]["youtube"])
    status = {"privacyStatus": "public", "selfDeclaredMadeForKids": bool(ch["tre_em"])}
    if when:
        status.update(privacyStatus="private",
                      publishAt=when.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"))
    if ch["nhan_ai"]:
        status["containsSyntheticMedia"] = True
    body = {"snippet": {"title": title, "description": desc, "categoryId": "24", "defaultLanguage": "vi"}, "status": status}
    size = Path(post["video"]).stat().st_size
    try:
        r = requests.post("https://www.googleapis.com/upload/youtube/v3/videos",
                          params={"uploadType": "resumable", "part": "snippet,status"}, json=body, timeout=60,
                          headers={**head, "X-Upload-Content-Length": str(size), "X-Upload-Content-Type": "video/mp4"})
    except requests.RequestException as e:
        raise LoiNenTang(f"Không kết nối được tới YouTube ({type(e).__name__})") from None
    if not r.ok or "Location" not in r.headers:
        _json(r)
        raise LoiNenTang("YouTube không cấp địa chỉ tải lên")
    with open(post["video"], "rb") as f:
        d = _call("PUT", r.headers["Location"], chac=False, data=f, timeout=(30, 1200),
                  headers={**head, "Content-Type": "video/mp4"})
    on_id(d["id"])
    return {"id": d["id"], "url": f"https://www.youtube.com/shorts/{d['id']}"}


def yt_is_live(kn, ch, vid) -> bool:
    d = _call("GET", f"{YT}/videos", params={"part": "status", "id": vid}, headers=_yt_head(kn, ch))
    return bool(d.get("items")) and d["items"][0]["status"]["privacyStatus"] == "public"


def yt_list(kn, ch) -> list[dict]:
    head, out, page = _yt_head(kn, ch), [], None
    up = _call("GET", f"{YT}/channels", params={"part": "contentDetails", "id": ch["yt_channel_id"]}, headers=head)
    if not up.get("items"):
        return []
    pl = up["items"][0]["contentDetails"]["relatedPlaylists"]["uploads"]
    while len(out) < 300:
        q = {"part": "snippet,status", "playlistId": pl, "maxResults": 50, **({"pageToken": page} if page else {})}
        d = _call("GET", f"{YT}/playlistItems", params=q, headers=head)
        out += [{"id": i["snippet"]["resourceId"]["videoId"], "text": i["snippet"]["title"],
                 "url": f"https://www.youtube.com/shorts/{i['snippet']['resourceId']['videoId']}"}
                for i in d.get("items", []) if i.get("status", {}).get("privacyStatus") == "public"]
        page = d.get("nextPageToken")
        if not page:
            break
    return out


def yt_stats(kn, ch, items: list[tuple[str, float | None]]) -> dict[str, dict]:
    head, out = _yt_head(kn, ch), {}
    ids = [i for i, _ in items]
    for k in range(0, len(ids), 50):
        part = ids[k:k + 50]
        d = _call("GET", f"{YT}/videos", params={"part": "statistics", "id": ",".join(part)}, headers=head)
        for v in d.get("items", []):
            s = v["statistics"]
            out[v["id"]] = {a: int(s[b]) if b in s else None for a, b in
                            (("views", "viewCount"), ("likes", "likeCount"), ("comments", "commentCount"))}
        # số liệu phân tích của YouTube về chậm 1–3 ngày; chưa có thì để trống
        try:
            a = _call("GET", "https://youtubeanalytics.googleapis.com/v2/reports", headers=head, params={
                "ids": "channel==MINE", "startDate": "2020-01-01", "endDate": dt.date.today().isoformat(),
                "metrics": "averageViewPercentage,shares,subscribersGained", "dimensions": "video",
                "filters": "video==" + ",".join(part)})
        except LoiNenTang:
            continue
        for vid, ret, sh, sub in a.get("rows") or []:
            if vid in out:
                out[vid].update(retention=round(ret, 1), shares=sh, follows=sub)
    return out


API = {"facebook": {"publish": fb_publish, "is_live": fb_is_live, "list": fb_list, "stats": fb_stats},
       "youtube": {"publish": yt_publish, "is_live": yt_is_live, "list": yt_list, "stats": yt_stats}}
