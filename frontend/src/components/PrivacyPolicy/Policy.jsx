import "./Policy.css";
import Footer from "../Footer/Footer.jsx";
import PageBackground from "../imgs/PageBackground/HomeBackground.jsx";
import { translations } from "../../lib/translations.js";
import PolicyContent from "./PolicyContent.jsx";

export default function Policy({ selectedLanguage }) {
	const currentTranslations = translations[selectedLanguage.code];

	return (
		<>
			<PageBackground>
				<main className="PolicyPage">
					<PolicyContent currentTranslations={currentTranslations} />
				</main>
			</PageBackground>
			<Footer currentTranslations={currentTranslations} />
		</>
	);
}
