"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchViewer, useSignedIn } from "@/lib/signed-in";

const Waiting = () => <div className="h-40 animate-pulse rounded-lg bg-kraft-100" />;
// The upload code is only downloaded by buyers who can write a review.
const ReviewForm = dynamic(() => import("./ReviewForm"), { ssr: false, loading: Waiting });

export default function ReviewBox({ productId, slug, t }) {
  const signedIn = useSignedIn();
  const [viewer, setViewer] = useState(undefined); // undefined: not known yet

  useEffect(() => {
    if (!signedIn) return;
    let alive = true;
    fetchViewer(productId).then((v) => alive && setViewer(v));
    return () => {
      alive = false;
    };
  }, [signedIn, productId]);

  if (signedIn && viewer === undefined) return <Waiting />;
  if (signedIn && viewer?.reviewed) return <p className="text-ink/75">{t.already}</p>;
  if (signedIn && viewer?.isBuyer) return <ReviewForm productId={productId} slug={slug} defaultName={viewer.name} t={t} />;
  return (
    <>
      <p className="text-ink/75">{t.loginFirst}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href={`/login?next=${encodeURIComponent(`/products/${slug}`)}`} className="btn-green">{t.login}</Link>
        <Link href="/signup" className="btn-ghost text-leaf-800">{t.signup}</Link>
      </div>
    </>
  );
}
