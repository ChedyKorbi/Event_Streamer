import Link from "next/link";

interface InvalidTokenPageProps {
  params: {
    slug: string;
  };
}

export default function InvalidTokenPage({ params }: InvalidTokenPageProps) {
  return (
    <main className="vg-invalid-shell">
      <section className="vg-invalid-card">
        <p className="vg-kicker">Access Error</p>
        <h1 className="vg-display">This invitation link is invalid</h1>
        <p>
          Your personal link may have expired or been revoked. Please contact the event organiser
          for a fresh invitation.
        </p>
        <Link href={`/watch/${params.slug}`} className="vg-btn vg-btn-primary">
          Go to PIN Page
        </Link>
      </section>
    </main>
  );
}
