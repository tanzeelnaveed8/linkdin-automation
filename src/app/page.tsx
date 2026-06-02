import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import {
  Users, MessageSquare, Bell, Shield, BarChart3, Tags, FileText, Zap, Upload, Network,
} from "lucide-react";

const features = [
  { icon: Upload, title: "CSV Import", desc: "Import LinkedIn connections from CSV exports. Automatic duplicate detection." },
  { icon: Users, title: "Connection Tracking", desc: "Track contact status, notes, and follow-up history for every connection." },
  { icon: FileText, title: "Message Templates", desc: "Create templates with variables like {{first_name}}, {{company}}, {{job_title}}." },
  { icon: Zap, title: "AI Personalization", desc: "GPT-powered message enhancement that adapts to each connection's profile." },
  { icon: Bell, title: "Follow-up Reminders", desc: "Never miss a follow-up. Get email alerts when reminders are due." },
  { icon: Tags, title: "Tags & Segmentation", desc: "Categorize connections: Founder, CEO, Recruiter, Investor, and custom tags." },
  { icon: BarChart3, title: "Analytics Dashboard", desc: "Track connection growth, contact rates, and networking activity over time." },
  { icon: Shield, title: "LinkedIn Compliant", desc: "No scraping, no automation. All data from your own CSV exports." },
];

export default async function LandingPage() {
  const { userId } = await auth();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-gray-950 dark:to-gray-900">
      <header className="border-b bg-white/80 dark:bg-gray-950/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto max-w-6xl px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <Network className="h-4 w-4 text-white" />
            </div>
            <span className="font-semibold">LN Assistant</span>
          </div>
          <div className="flex items-center gap-3">
            {userId ? (
              <Link
                href="/dashboard"
                className="text-sm font-medium rounded-lg bg-primary text-white px-4 py-2 hover:bg-primary/90 transition-colors"
              >
                Go to Dashboard →
              </Link>
            ) : (
              <>
                <Link href="/sign-in" className="text-sm font-medium hover:text-primary transition-colors">
                  Sign in
                </Link>
                <Link
                  href="/sign-up"
                  className="text-sm font-medium rounded-lg bg-primary text-white px-4 py-2 hover:bg-primary/90 transition-colors"
                >
                  Get Started Free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="container mx-auto max-w-6xl px-6 py-24 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-8">
            <Shield className="h-3.5 w-3.5" />
            100% LinkedIn-compliant — no scraping or automation
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight mb-6 bg-gradient-to-br from-gray-900 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent">
            LinkedIn Networking
            <br />
            Made Smarter
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            Import your LinkedIn connections, generate personalized messages, track your outreach,
            and never miss a follow-up — all without violating LinkedIn&apos;s terms.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/sign-up"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-white px-8 py-4 text-base font-semibold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25"
            >
              Start for Free
            </Link>
            <Link
              href="/sign-in"
              className="inline-flex items-center justify-center gap-2 rounded-xl border bg-white dark:bg-gray-900 px-8 py-4 text-base font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </section>

        <section className="container mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-3xl font-bold text-center mb-4">Everything You Need</h2>
          <p className="text-center text-muted-foreground mb-12 max-w-xl mx-auto">
            A complete toolkit for managing LinkedIn relationships professionally and efficiently.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-xl border bg-white dark:bg-gray-900 p-6 hover:shadow-md transition-shadow"
              >
                <div className="rounded-lg bg-primary/10 p-2.5 w-fit mb-4">
                  <f.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t bg-primary/5 dark:bg-primary/10">
          <div className="container mx-auto max-w-6xl px-6 py-20 text-center">
            <h2 className="text-3xl font-bold mb-4">Ready to network smarter?</h2>
            <p className="text-muted-foreground mb-8">
              Join professionals using LN Assistant to manage their LinkedIn connections effectively.
            </p>
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-2 rounded-xl bg-primary text-white px-8 py-4 text-base font-semibold hover:bg-primary/90 transition-colors"
            >
              Get Started Free →
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="container mx-auto max-w-6xl px-6 flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="h-5 w-5 rounded bg-primary flex items-center justify-center">
              <Network className="h-3 w-3 text-white" />
            </div>
            <span>LinkedIn Networking Assistant</span>
          </div>
          <p>© {new Date().getFullYear()} — All rights reserved</p>
        </div>
      </footer>
    </div>
  );
}
