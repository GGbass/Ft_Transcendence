import "./Exp.css";
import {React, useState} from "react";
import { EXP } from "./index.jsx";

function	renderExpBar(expPercent, currentExp, totalExp)
{
	return (
		<div className="ExpBar">
			<span className="ExpBarFill" style={{ width: `${expPercent}%` }}></span>
			<span className="ExpBarText">{currentExp} / {totalExp}</span>
		</div>
	);
}

function	renderLevelLabel(level) {
	return (
		<div className="ExpLevel">
			<span className="ExpLevelLabel">Lv</span>
			<span className="ExpLevelNumber">{level}</span>
		</div>
	);
}

function	renderExpCircle(level) {
	return (
		<div className="ExpCircle">
			<div className="ExpCircleInner">
				{renderLevelLabel(level)}
			</div>
		</div>
	);
}

export default function Exp({ })
{
	const	level = 40;
	const	expPercent = 65;
	const	currentExp = 1500;
	const	totalExp = 2000;

	/*	it has to be done using useSTate 
		after getting the info from backend*/

	return (
		<div
			className="ExpContainer"
			style={{ "--exp": `${expPercent}%` }}
		>
			{renderExpCircle(level)}
			{renderExpBar(expPercent, currentExp, totalExp)}
		</div>
	);
}