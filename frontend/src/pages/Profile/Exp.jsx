import "./Exp.css";

function renderExpCircle() {
	return (
		<div className="ExpCircle">
			<div className="ExpCircleInner">
				<div className="ExpCircleFill"></div>
			</div>
		</div>
	);
}

export default function Exp()
{
	return (
		<div>{renderExpCircle()}</div>
	);
}