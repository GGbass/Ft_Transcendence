import "./PageBackground.css";
import backgroundImage from "../../../images/background.jpg";

export default function PageBackground({ children, className = "" })
{
	const classes = className ? `page-background ${className}` : "page-background";

	return (
		<div
			className={classes}
			style={{
				backgroundImage: `url(${backgroundImage})`,
			}}
		>
			{children}
		</div>
	);
}