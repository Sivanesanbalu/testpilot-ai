import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Copy, Check, Loader2 } from "lucide-react";

const SAMPLE = `import { test, expect } from '@playwright/test';

test('user can complete checkout flow', async ({ page }) => {
  await page.goto('https://app.example.com');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByLabel('Email').fill('qa@testpilot.ai');
  await page.getByLabel('Password').fill(process.env.QA_PASSWORD!);
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page).toHaveURL(/dashboard/);
  await page.getByRole('link', { name: 'Pricing' }).click();
  await page.getByRole('button', { name: 'Upgrade to Pro' }).click();

  await page.getByLabel('Card number').fill('4242 4242 4242 4242');
  await page.getByLabel('Expiry').fill('12/29');
  await page.getByLabel('CVC').fill('123');
  await page.getByRole('button', { name: 'Pay $49' }).click();

  await expect(page.getByText('Payment successful')).toBeVisible();
});`;

export function AITestGenerator() {
  const [prompt, setPrompt] = useState("Test the checkout flow including payment with a valid card");
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const generate = () => {
    setLoading(true);
    setOutput(null);
    setTimeout(() => {
      setLoading(false);
      setOutput(SAMPLE);
    }, 1400);
  };

  const copy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="size-8 rounded-lg bg-gradient-aurora flex items-center justify-center shadow-glow">
          <Sparkles className="size-4 text-white" />
        </div>
        <div>
          <h3 className="text-sm font-semibold">AI Test Generator</h3>
          <p className="text-xs text-muted-foreground">Describe what you want to test — get Playwright code instantly.</p>
        </div>
      </div>

      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        rows={3}
        placeholder="Describe what you want to test..."
        className="w-full rounded-xl bg-input/40 border border-border focus:border-primary/60 focus:ring-2 focus:ring-primary/20 outline-none p-3 text-sm resize-none transition"
      />

      <div className="flex justify-end mt-3">
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={generate}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-aurora text-white text-sm font-medium shadow-glow disabled:opacity-70"
        >
          {loading ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
          {loading ? "Generating..." : "Generate Test"}
        </motion.button>
      </div>

      <AnimatePresence>
        {output && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 relative rounded-xl bg-background/60 border border-border overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/40">
              <div className="flex items-center gap-2 text-xs">
                <span className="size-2 rounded-full bg-destructive/70" />
                <span className="size-2 rounded-full bg-warning/70" />
                <span className="size-2 rounded-full bg-success/70" />
                <span className="text-muted-foreground ml-2">checkout-flow.spec.ts</span>
              </div>
              <button onClick={copy} className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
                {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <pre className="p-4 text-xs leading-relaxed overflow-x-auto scrollbar-thin text-foreground/90">
              <code>{output}</code>
            </pre>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
