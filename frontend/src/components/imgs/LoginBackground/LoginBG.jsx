import "./LoginBG.css";

import backgroundImage from "../../../../images/LoginPage.jpeg";

export default function LoginPageBackground({ children, className = "" })
{
	const BG = className ? `page-background ${className}` : "page-background";

	return (
		<div className={BG}
		style={{
			backgroundImage: `url(${backgroundImage})` }}>
			{children}
		</div>
		);
}