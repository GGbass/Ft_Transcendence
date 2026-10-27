// Terms.jsx
import { useState } from "react";

import "./Terms.css";

function renderTermsBox(t, onAccept, onRefuse)
{
	return (
		<div className="TermsOverlay">
			<div className="TermsBox" role="dialog" aria-modal="true">
				<h2 className="TermsTitle">{t.termsTitle}</h2>
				<p className="TermsText">{t.termsText}</p>
				<div className="TermsActions">
					<button type="button" className="TermsRefuse" onClick={onRefuse}>
						{t.termsRefuse}
					</button>
					<button type="button" className="TermsAccept" onClick={onAccept}>
						{t.termsAccept}
					</button>
				</div>
			</div>
		</div>
	);
}

export default function Terms({
	currentTranslations,
	displayAsPage = false,
	onAccept,
	onRefuse,
})
{
	const t = currentTranslations;
	const [isOpen, setIsOpen] = useState(false);

	function handleAccept()
	{
		setIsOpen(false);
		onAccept?.();
	}

	function handleRefuse()
	{
		setIsOpen(false);
		onRefuse?.();
	}

	if (displayAsPage) {
		return (
			<main className="TermsPage">
				<h1 className="TermsTitle">{t.termsTitle}</h1>
				<p className="TermsText">{t.termsText}</p>
			</main>
		);
	}

	return (
		<>
			<button type="button" className="TermsButton" onClick={() => setIsOpen(true)}>
				{t.termsButton}
			</button>
			{isOpen && renderTermsBox(t, handleAccept, handleRefuse)}
		</>
	);
}