import { ButtonLink, Container } from "@/components/ui";
import { SiteChrome } from "@/components/layout/SiteChrome";

export default function NotFound() {
  return (
    <SiteChrome>
    <section className="bg-blueprint-light py-28">
      <Container className="text-center">
        <p className="font-display text-7xl font-extrabold text-brand-500">404</p>
        <h1 className="mt-4 font-display text-3xl font-bold text-navy-900">This page isn&apos;t on the plans</h1>
        <p className="mt-3 text-muted">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
        <div className="mt-8 flex justify-center gap-3">
          <ButtonLink href="/">Back to Home</ButtonLink>
          <ButtonLink href="/contact#quote" variant="outline">
            Request a Quote
          </ButtonLink>
        </div>
      </Container>
    </section>
    </SiteChrome>
  );
}
