import "./HomeBackground.css";

import backgroundImage from "../../../../images/RegisterPage2.jpeg";

export default function PageBackground({ children, className = "" }) {
	const classes = className
		? `page-background ${className}`
		: "page-background";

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
