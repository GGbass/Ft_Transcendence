import Footer from "../Footer/Footer.jsx";
import PageBackground from "../imgs/PageBackground/HomeBackground.jsx";
import { translations } from "../../lib/translations.js";

export default function TermsPage({ selectedLanguage }) {
	const currentTranslations =
		translations[selectedLanguage?.code] ?? translations.en;

	return (
		<>
			<PageBackground>
				<main className="TermsPage">
					<header className="TermsPageHeader">
						<h1 className="TermsTitle">
							{currentTranslations.termsTitle}
						</h1>
						<p className="TermsUpdated">
							{currentTranslations.termsUpdated}
						</p>
						<p className="TermsIntro">
							{currentTranslations.termsIntro}
						</p>
					</header>

					<div className="TermsPageContent">
						{currentTranslations.termsSections.map((section) => (
							<section key={section.title} className="TermsSection">
								<h2 className="TermsSectionTitle">
									{section.title}
								</h2>
								<p className="TermsSectionText">{section.text}</p>
							</section>
						))}
					</div>
				</main>
			</PageBackground>
			<Footer currentTranslations={currentTranslations} />
		</>
	);
}
