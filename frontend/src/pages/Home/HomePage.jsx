import "./HomePage.css";
import { useEffect, useState } from "react";
import Header from "../../components/Header/Header.jsx";
import backgroundImage from "../../../images/background.jpg";

const features = [
    {
        title: "Laravel route",
        text: "The controller sends data into the view and keeps the page logic organized.",
    },
    {
        title: "React component",
        text: "This part of the page is now rendered by React instead of Blade.",
    },
    {
        title: "Tailwind styling",
        text: "The layout stays clean and fast using utility classes directly in the markup.",
    },
];

export default function HomePage() {
    const [backendStatus, setBackendStatus] = useState(
        "checking backend connection...",
    );

    useEffect(() => {
        let ignore = false;

        async function loadBackendStatus() {
            try {
                const response = await fetch("/api/status");
                const data = await response.json();

                if (!ignore) {
                    setBackendStatus(
                        `${data.message} on port ${data.port} at ${data.time}`,
                    );
                }
            } catch (error) {
                if (!ignore) {
                    setBackendStatus("backend connection failed");
                }
            }
        }

        loadBackendStatus();

        return () => {
            ignore = true;
        };
    }, []);

    return (
        <div
            className="background-image"
            style={{
                backgroundImage: `url(${backgroundImage})`,
            }}
        >
            <Header />

            <section className="mx-auto max-w-5xl px-6 py-16">
                <h4 className="h2">My Home Brew React</h4>

                <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <p className="text-sm font-semibold text-slate-900">
                        Backend connection test
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                        {backendStatus}
                    </p>
                </div>

                <div className="mt-10 grid gap-4 sm:grid-cols-3">
                    {features.map((feature) => (
                        <article
                            key={feature.title}
                            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                        >
                            <h2 className="text-sm font-semibold text-slate-900">
                                {feature.title}
                            </h2>
                            <p className="mt-2 text-sm text-slate-600">
                                {feature.text}
                            </p>
                        </article>
                    ))}
                </div>
            </section>
        </div>
    );
}
