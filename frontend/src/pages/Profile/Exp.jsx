import "./Exp.css";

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
	const level = 100;
	const expPercent = 60;

	return (
		<div
			className="ExpContainer"
			style={{ "--exp": `${expPercent}%` }}
		>
			{renderExpCircle(level)}
		</div>
	);
}