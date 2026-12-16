import React from 'react';
import {Composition, Still} from 'remotion';
import type {CalculateMetadataFunction} from 'remotion';
import {Avatar, Banner, brandSample} from './Brand';
import {CastSheet, castSample} from './CastSheet';
import {Cover} from './Cover';
import {sample} from './sample';
import {Short} from './Short';
import type {ShortProps} from './types';

const meta: CalculateMetadataFunction<ShortProps> = ({props}) => ({
	durationInFrames: Math.max(1, props.durationInFrames),
	fps: props.fps,
	width: props.width,
	height: props.height,
});

export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="Short" component={Short} defaultProps={sample} calculateMetadata={meta} fps={30} width={1080} height={1920} durationInFrames={sample.durationInFrames} />
		<Still id="Cover" component={Cover} defaultProps={sample} width={1080} height={1920} />
		<Still id="Cast" component={CastSheet} defaultProps={castSample} width={1920} height={1080} />
		<Still id="Avatar" component={Avatar} defaultProps={brandSample} width={1080} height={1080} />
		<Still id="Banner" component={Banner} defaultProps={brandSample} width={1640} height={624} />
	</>
);
