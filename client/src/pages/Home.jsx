import { useState } from "react";
import { Link } from "react-router-dom";

import {
  MessageCircle,
  Users,
  Zap,
  ShieldCheck,
  Image as ImageIcon,
  CheckCheck,
  ArrowRight,
  Menu,
  X,
} from "lucide-react";

const features = [
  {
    icon: Zap,
    title: "Real-Time Messaging",
    description:
      "Send and receive messages instantly with smooth real-time communication.",
  },
  {
    icon: Users,
    title: "Group Conversations",
    description:
      "Create groups, connect with multiple people, and manage your conversations.",
  },
  {
    icon: CheckCheck,
    title: "Read Receipts",
    description:
      "Know when your messages are delivered and seen by other people.",
  },
  {
    icon: ImageIcon,
    title: "Image Sharing",
    description:
      "Share images with your friends and make conversations more interactive.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Authentication",
    description:
      "Protected routes and JWT-based authentication keep accounts protected.",
  },
  {
    icon: MessageCircle,
    title: "Typing Indicators",
    description:
      "See when someone is typing and enjoy a more natural chat experience.",
  },
];

const Home = () => {
  const [mobileMenu, setMobileMenu] = useState(false);

  return (
    <div className="min-h-screen overflow-hidden bg-[#080d1b] text-white">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#080d1b]/90 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 shadow-lg shadow-violet-500/20">
              <MessageCircle size={25} />
            </div>

            <span className="text-2xl font-bold tracking-tight">
              Chat<span className="text-violet-400">Wave</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-9 md:flex">
            <a
              href="#home"
              className="text-sm text-gray-300 transition hover:text-white"
            >
              Home
            </a>

            <a
              href="#features"
              className="text-sm text-gray-300 transition hover:text-white"
            >
              Features
            </a>

            <a
              href="#about"
              className="text-sm text-gray-300 transition hover:text-white"
            >
              About
            </a>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/login"
              className="rounded-xl px-5 py-2.5 text-sm font-semibold text-gray-200 transition hover:bg-white/10"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold transition hover:bg-violet-500"
            >
              Get Started
              <ArrowRight className="ml-2 inline" size={16} />
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenu(!mobileMenu)}
            className="rounded-lg border border-white/10 p-2 md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileMenu ? <X size={22} /> : <Menu size={22} />}
          </button>
        </nav>

        {/* Mobile Navigation */}
        {mobileMenu && (
          <div className="border-t border-white/10 bg-[#0c1325] px-5 py-5 md:hidden">
            <div className="flex flex-col gap-4">
              <a
                href="#home"
                onClick={() => setMobileMenu(false)}
                className="text-gray-300 hover:text-white"
              >
                Home
              </a>

              <a
                href="#features"
                onClick={() => setMobileMenu(false)}
                className="text-gray-300 hover:text-white"
              >
                Features
              </a>

              <a
                href="#about"
                onClick={() => setMobileMenu(false)}
                className="text-gray-300 hover:text-white"
              >
                About
              </a>

              <div className="my-2 h-px bg-white/10" />

              <Link
                to="/login"
                onClick={() => setMobileMenu(false)}
                className="rounded-xl border border-white/10 py-3 text-center font-semibold"
              >
                Login
              </Link>

              <Link
                to="/register"
                onClick={() => setMobileMenu(false)}
                className="rounded-xl bg-violet-600 py-3 text-center font-semibold"
              >
                Create Account
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <main>
        <section
          id="home"
          className="relative mx-auto grid max-w-7xl items-center gap-16 px-5 py-24 sm:px-8 lg:min-h-[700px] lg:grid-cols-2 lg:py-20"
        >
          {/* Background Effects */}
          <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-violet-600/20 blur-[130px]" />
          <div className="pointer-events-none absolute right-0 top-40 h-96 w-96 rounded-full bg-blue-600/20 blur-[140px]" />

          <div className="relative z-10">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-2 text-sm text-violet-300">
              <Zap size={15} />
              Modern Real-Time Messaging
            </div>

            <h1 className="max-w-2xl text-5xl leading-[1.12] font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
              Connect.
              <br />
              Chat.
              <br />
              <span className="bg-gradient-to-r from-violet-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
                Communicate.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-gray-400 sm:text-lg">
              Experience a better way to stay connected. Chat with friends,
              create groups, share moments, and enjoy conversations in real
              time with ChatWave.
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <Link
                to="/register"
                className="group inline-flex items-center justify-center gap-3 rounded-xl bg-violet-600 px-7 py-4 font-semibold shadow-xl shadow-violet-600/20 transition hover:-translate-y-1 hover:bg-violet-500"
              >
                Start Chatting
                <ArrowRight
                  size={19}
                  className="transition group-hover:translate-x-1"
                />
              </Link>

              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-xl border border-white/15 px-7 py-4 font-semibold text-gray-200 transition hover:border-violet-400/60 hover:bg-white/5"
              >
                Login to Account
              </Link>
            </div>

            <div className="mt-11 flex flex-wrap items-center gap-x-7 gap-y-4 text-sm text-gray-400">
              <span className="flex items-center gap-2">
                <CheckCheck size={18} className="text-violet-400" />
                Instant Messaging
              </span>

              <span className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-violet-400" />
                Secure Access
              </span>
            </div>
          </div>

          {/* Chat Preview */}
          <div className="relative z-10 mx-auto w-full max-w-[470px]">
            <div className="absolute -inset-5 rounded-[35px] bg-gradient-to-br from-violet-600/30 to-blue-600/20 blur-3xl" />

            <div className="relative overflow-hidden rounded-[25px] border border-white/10 bg-[#111a2e] shadow-2xl shadow-black/40">
              {/* Chat Header */}
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-blue-500 text-lg font-bold">
                    A
                  </div>

                  <div>
                    <h3 className="font-semibold">Alex Morgan</h3>
                    <p className="mt-1 flex items-center gap-2 text-xs text-emerald-400">
                      <span className="h-2 w-2 rounded-full bg-emerald-400" />
                      Online
                    </p>
                  </div>
                </div>

                <MessageCircle className="text-violet-400" size={23} />
              </div>

              {/* Messages */}
              <div className="space-y-6 px-5 py-8">
                <p className="text-center text-xs text-gray-500">
                  TODAY · 10:42 AM
                </p>

                <div className="flex items-end gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-500 text-xs font-bold">
                    A
                  </div>

                  <div className="max-w-[80%] rounded-2xl rounded-bl-sm border border-white/5 bg-[#202c43] px-4 py-3">
                    <p className="text-sm text-gray-200">
                      Hey! How are you doing today?
                    </p>
                    <p className="mt-2 text-right text-[10px] text-gray-500">
                      10:42 AM
                    </p>
                  </div>
                </div>

                <div className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-3">
                    <p className="text-sm">
                      I'm great! Just trying out ChatWave. It looks amazing!
                    </p>

                    <div className="mt-2 flex items-center justify-end gap-2">
                      <span className="text-[10px] text-white/70">
                        10:43 AM
                      </span>
                      <CheckCheck size={15} className="text-cyan-200" />
                    </div>
                  </div>
                </div>

                <div className="flex items-end gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-500 text-xs font-bold">
                    A
                  </div>

                  <div className="rounded-2xl rounded-bl-sm bg-[#202c43] px-4 py-3">
                    <p className="text-sm text-gray-200">
                      Love it! Let's chat more 🚀
                    </p>
                    <p className="mt-2 text-right text-[10px] text-gray-500">
                      10:43 AM
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pl-2 text-xs text-gray-400">
                  <span className="flex gap-1">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400 [animation-delay:150ms]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400 [animation-delay:300ms]" />
                  </span>
                  Alex is typing...
                </div>
              </div>

              {/* Message Input Preview */}
              <div className="border-t border-white/10 p-4">
                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0c1426] px-4 py-3">
                  <span className="flex-1 text-sm text-gray-500">
                    Type your message...
                  </span>
                  <div className="rounded-lg bg-violet-600 p-2">
                    <ArrowRight size={17} />
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-5 -left-5 hidden items-center gap-3 rounded-2xl border border-white/10 bg-[#162138] p-4 shadow-xl sm:flex">
              <div className="rounded-xl bg-emerald-500/15 p-3 text-emerald-400">
                <Zap size={22} />
              </div>
              <div>
                <p className="text-sm font-semibold">Real-Time</p>
                <p className="text-xs text-gray-400">Instant messages</p>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section
          id="features"
          className="border-t border-white/5 bg-[#0c1324] px-5 py-24 sm:px-8"
        >
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto mb-16 max-w-2xl text-center">
              <p className="mb-4 text-sm font-bold tracking-[0.2em] text-violet-400 uppercase">
                Powerful Features
              </p>

              <h2 className="text-3xl font-bold sm:text-5xl">
                Everything you need to{" "}
                <span className="text-violet-400">stay connected</span>
              </h2>

              <p className="mt-5 leading-7 text-gray-400">
                Enjoy modern messaging features designed to make every
                conversation better.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={feature.title}
                    className="group rounded-2xl border border-white/10 bg-[#111a2e] p-7 transition duration-300 hover:-translate-y-2 hover:border-violet-500/50 hover:bg-[#151f37]"
                  >
                    <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-400 transition group-hover:bg-violet-600 group-hover:text-white">
                      <Icon size={27} />
                    </div>

                    <h3 className="mb-3 text-xl font-bold">
                      {feature.title}
                    </h3>

                    <p className="text-sm leading-7 text-gray-400">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* About Section */}
        <section
          id="about"
          className="relative overflow-hidden px-5 py-24 sm:px-8"
        >
          <div className="pointer-events-none absolute left-1/2 top-0 h-80 w-80 -translate-x-1/2 rounded-full bg-violet-600/10 blur-[120px]" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="mb-4 text-sm font-bold tracking-[0.2em] text-violet-400 uppercase">
                Why ChatWave?
              </p>

              <h2 className="text-3xl leading-tight font-bold sm:text-5xl">
                Conversations that bring people closer.
              </h2>

              <p className="mt-6 leading-8 text-gray-400">
                ChatWave brings essential communication tools together in one
                place. Whether you are having a private conversation or
                connecting with a group, enjoy a smooth and organized chat
                experience.
              </p>

              <Link
                to="/register"
                className="mt-8 inline-flex items-center gap-3 rounded-xl bg-violet-600 px-6 py-4 font-semibold transition hover:bg-violet-500"
              >
                Join ChatWave
                <ArrowRight size={18} />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/10 bg-[#111a2e] p-6 sm:p-8">
                <MessageCircle
                  className="mb-5 text-violet-400"
                  size={32}
                />
                <h3 className="text-lg font-bold">Private Chats</h3>
                <p className="mt-2 text-sm leading-6 text-gray-400">
                  Connect directly with your friends.
                </p>
              </div>

              <div className="mt-8 rounded-2xl border border-white/10 bg-[#111a2e] p-6 sm:p-8">
                <Users className="mb-5 text-blue-400" size={32} />
                <h3 className="text-lg font-bold">Group Chats</h3>
                <p className="mt-2 text-sm leading-6 text-gray-400">
                  Bring everyone into one conversation.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#111a2e] p-6 sm:p-8">
                <Zap className="mb-5 text-cyan-400" size={32} />
                <h3 className="text-lg font-bold">Instant Updates</h3>
                <p className="mt-2 text-sm leading-6 text-gray-400">
                  Stay connected with real-time updates.
                </p>
              </div>

              <div className="mt-8 rounded-2xl border border-white/10 bg-[#111a2e] p-6 sm:p-8">
                <ShieldCheck
                  className="mb-5 text-emerald-400"
                  size={32}
                />
                <h3 className="text-lg font-bold">Protected Routes</h3>
                <p className="mt-2 text-sm leading-6 text-gray-400">
                  Access your account through secure authentication.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="px-5 pb-24 sm:px-8">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-700 via-violet-800 to-blue-900 px-6 py-16 text-center sm:px-12">
            <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-32 -right-20 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />

            <div className="relative">
              <MessageCircle
                className="mx-auto mb-6 text-violet-200"
                size={45}
              />

              <h2 className="text-3xl font-bold sm:text-5xl">
                Your conversations start here.
              </h2>

              <p className="mx-auto mt-5 max-w-xl leading-7 text-violet-100/80">
                Create your account and experience a smarter way to connect
                with people.
              </p>

              <Link
                to="/register"
                className="mt-9 inline-flex items-center gap-3 rounded-xl bg-white px-7 py-4 font-bold text-violet-700 transition hover:-translate-y-1 hover:bg-gray-100"
              >
                Create Free Account
                <ArrowRight size={19} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#060a14] px-5 py-10 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 sm:flex-row">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600">
              <MessageCircle size={22} />
            </div>
            <span className="text-xl font-bold">
              Chat<span className="text-violet-400">Wave</span>
            </span>
          </Link>

          <p className="text-center text-sm text-gray-500">
            Connect. Chat. Communicate.
          </p>

          <div className="flex items-center gap-5 text-sm text-gray-400">
            <Link to="/login" className="transition hover:text-white">
              Login
            </Link>

            <Link to="/register" className="transition hover:text-white">
              Register
            </Link>

            <a
              href="https://github.com/yahyadeveloper261/ChatWave"
              target="_blank"
              rel="noreferrer"
              className="transition hover:text-white"
            >
              GitHub
            </a>
          </div>
        </div>

        <div className="mx-auto mt-8 max-w-7xl border-t border-white/10 pt-6 text-center text-xs text-gray-600">
          © {new Date().getFullYear()} ChatWave. Made with care by Muhammad Yahya.
        </div>
      </footer>
    </div>
  );
};

export default Home;