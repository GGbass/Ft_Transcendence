export default function PolicyContent({ currentTranslations })
{
	return (
		<>
			<header className="PolicyHeader">
				<h1 className="PolicyTitle">{currentTranslations.policyTitle}</h1>
				<p className="PolicyUpdated">{currentTranslations.policyUpdated}</p>
			</header>
			<div className="PolicyContent">
				{currentTranslations.policySections.map((section) => (
					<section key={section.title} className="PolicySection">
						<h2 className="PolicySectionTitle">{section.title}</h2>
						<p className="PolicySectionText">{section.text}</p>
					</section>
				))}
			</div>
		</>
	);
}
