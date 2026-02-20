import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Map,
  Route,
  Download,
  Share2,
  Mountain,
  Compass,
  ArrowRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

const features = [
  {
    icon: Map,
    title: "Draw Routes on a Map",
    description:
      "Click to place waypoints and watch your route snap to real roads. Our cycling-aware routing finds the best paths for bikes.",
  },
  {
    icon: Mountain,
    title: "Elevation & Distance",
    description:
      "See total distance in km, elevation gain/loss, and estimated cycling time. Know exactly what you're getting into before you ride.",
  },
  {
    icon: Download,
    title: "Export GPX Files",
    description:
      "Download your route as a GPX file and load it into Strava, Komoot, Garmin, Wahoo, or any cycling app.",
  },
  {
    icon: Share2,
    title: "Share Your Routes",
    description:
      "Generate a Google Maps link to follow on your phone, download a route image, or share a link with friends.",
  },
  {
    icon: Route,
    title: "Save & Organize",
    description:
      "Save your planned routes with details like city, state, and description. Access them anytime from your dashboard.",
  },
  {
    icon: Compass,
    title: "Discover Routes",
    description:
      "Browse public routes shared by other cyclists. Find great rides in your area and download them for your next session.",
  },
];

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const planHref = user ? "/map" : "/auth/signup";
  const planLabel = user ? "Start Planning" : "Start Planning";
  const ctaHref = user ? "/map" : "/auth/signup";
  const ctaLabel = user ? "Go to Planner" : "Create Free Account";
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-linear-to-br from-green-50 via-white to-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-gray-900">
              Plan Your Perfect{" "}
              <span className="text-green-700">Cycling Route</span>
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-gray-600 leading-8">
              Draw routes on an interactive map, get distance and elevation
              data, export GPX files for your bike computer, and share routes
              with fellow cyclists.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/explore">
                <Button
                  size="lg"
                  className="bg-green-700 hover:bg-green-800 text-base px-8 w-full sm:w-auto"
                >
                  <Compass className="h-5 w-5 mr-2" />
                  Explore Routes
                </Button>
              </Link>
              <Link href={planHref}>
                <Button
                  size="lg"
                  variant="outline"
                  className="text-base px-8 w-full sm:w-auto border-green-700 text-green-700 hover:bg-green-50"
                >
                  {planLabel}
                  <ArrowRight className="h-5 w-5 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute inset-0 -z-10 opacity-30">
          <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-green-200 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-200 rounded-full blur-3xl" />
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
              Everything a Cyclist Needs
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              From planning to riding — we&apos;ve got you covered.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="p-6 rounded-xl border border-gray-100 hover:border-green-200 hover:shadow-lg transition-all duration-200 group"
              >
                <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center mb-4 group-hover:bg-green-200 transition-colors">
                  <feature.icon className="h-6 w-6 text-green-700" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-green-700">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Ready to Plan Your Next Ride?
          </h2>
          <p className="mt-4 text-lg text-green-100">
            Join CycleRoute and start mapping your cycling adventures today.
            It&apos;s free to get started.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link href={ctaHref}>
              <Button
                size="lg"
                className="bg-white text-green-700 hover:bg-green-50 text-base px-8 w-full sm:w-auto"
              >
                {ctaLabel}
              </Button>
            </Link>
            <Link href="/explore">
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-green-600 text-base px-8 w-full sm:w-auto"
              >
                Browse Public Routes
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
