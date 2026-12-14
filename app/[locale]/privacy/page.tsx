import { getDict } from '@/lib/dict';
import { site } from '@/content/site';

export default async function Privacy({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = getDict(locale);
  return (
    <main className="mx-auto max-w-[760px] px-5 py-20 text-[17px] leading-relaxed text-ink md:py-28">
      <a href="../" className="text-sm underline underline-offset-4">{site.name}</a>
      <h1 className="mt-6 text-4xl font-light text-navy">{t.footer.privacy}</h1>
      {/* [REVIEW WITH A BC LAWYER BEFORE LAUNCH] Draft aligned with BC PIPA. */}
      <div className="mt-8 flex flex-col gap-5" dir="ltr">
        <p>{site.legalName} collects the details you send through this website (name, phone or email, city, project type, any photos or plans, and how you found us) to answer your request and prepare a quote.</p>
        <p>Your details are stored with our website and customer-management providers in Canada or the United States and are only shared with people who work on your project. We do not sell personal information.</p>
        <p>You can ask us to see, correct or delete your information at any time. Contact: [PRIVACY CONTACT EMAIL].</p>
        <p>Phone calls to the number on this site may be logged, and if recorded you will hear a notice at the start of the call.</p>
      </div>
    </main>
  );
}
