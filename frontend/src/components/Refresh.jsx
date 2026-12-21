
import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import {
  FiArrowUpRight,
  FiCode,
  FiUsers,
  FiCompass,
  FiMessageCircle,
  FiLayers,
  FiZap,
  FiMove,
} from "react-icons/fi";

const features = [
  {
    number: "01",
    title: "Connect with people",
    description:
      "Build meaningful connections, meet developers and become part of a growing tech community.",
    icon: FiUsers,
  },
  {
    number: "02",
    title: "Showcase your work",
    description:
      "Share your projects, ideas and achievements. Let the world discover what you create.",
    icon: FiLayers,
  },
  {
    number: "03",
    title: "Explore technology",
    description:
      "Discover new ideas, learn new skills and explore the possibilities of modern technology.",
    icon: FiCompass,
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 25,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: "easeOut",
    },
  },
};

export default function Refresh() {
  const navigate = useNavigate();

  const handleStart = () => {
    navigate("/");
  };

  return (
    <main className="min-h-screen bg-white text-[#171717] overflow-hidden">

      {/* Background decoration */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">

        <div className="absolute top-[-250px] right-[-150px] w-[550px] h-[550px] rounded-full bg-blue-100/50 blur-[120px]" />

        <div className="absolute bottom-[-250px] left-[-150px] w-[550px] h-[550px] rounded-full bg-indigo-100/40 blur-[120px]" />

      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-20">

        {/* Navbar */}
        <motion.header
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="h-24 flex items-center justify-between border-b border-gray-100"
        >

          {/* Brand */}
          <div className="flex items-center gap-3">

            <div className="w-10 h-10 rounded-xl bg-[#171717] text-white flex items-center justify-center">
              <FiCode size={21} />
            </div>

            <div>
              <h2 className="text-xl font-bold tracking-tight">
                Sirajverse
              </h2>

              <p className="text-[10px] text-gray-400 uppercase tracking-[2px]">
                Digital Community
              </p>
            </div>

          </div>

          {/* Right */}
          <div className="hidden sm:flex items-center gap-2 text-sm text-gray-500">

            <span className="w-2 h-2 rounded-full bg-green-500" />

            A community for creators

          </div>

        </motion.header>

        {/* Hero */}
        <section className="pt-20 lg:pt-28 pb-20">

          <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-16 items-center">

            {/* Hero content */}
            <div>

              <motion.div
                variants={itemVariants}
                initial="hidden"
                animate="visible"
                className="inline-flex items-center gap-2 border border-gray-200 rounded-full px-4 py-2 mb-8 bg-white shadow-sm"
              >

                <FiZap className="text-blue-600" size={15} />

                <span className="text-xs font-medium text-gray-600 tracking-wide">
                  YOUR SPACE TO CREATE AND CONNECT
                </span>

              </motion.div>

              <motion.h1
                variants={itemVariants}
                initial="hidden"
                animate="visible"
                className="text-[48px] sm:text-[62px] lg:text-[76px] font-bold leading-[1.08] tracking-[-3px] mb-7"
              >

                Welcome to

                <br />

                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500">
                  Sirajverse.
                </span>

                <br />

                <span className="text-gray-300">
                  Think. Create. Connect.
                </span>

              </motion.h1>

              <motion.p
                variants={itemVariants}
                initial="hidden"
                animate="visible"
                className="max-w-xl text-gray-500 text-base sm:text-lg leading-8 mb-10"
              >
                Your journey into technology starts here. Connect
                with developers, share your ideas, showcase your
                projects and explore a community built for curious
                minds and creative people.
              </motion.p>

              {/* Buttons */}
              <motion.div
                variants={itemVariants}
                initial="hidden"
                animate="visible"
                className="flex flex-wrap items-center gap-5"
              >

                <motion.button
                  onClick={handleStart}
                  whileHover={{
                    scale: 1.04,
                    boxShadow: "0 12px 30px rgba(37,99,235,0.18)",
                  }}
                  whileTap={{ scale: 0.96 }}
                  className="flex items-center gap-5 bg-[#171717] text-white pl-7 pr-5 py-4 rounded-full text-sm font-semibold transition-colors hover:bg-blue-600"
                >

                  Start Exploring

                  <span className="w-8 h-8 bg-white/15 rounded-full flex items-center justify-center">
                    <FiArrowUpRight size={18} />
                  </span>

                </motion.button>

                <span className="text-sm text-gray-400">
                  Discover what's possible.
                </span>

              </motion.div>

            </div>

            {/* Right visual */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, x: 20 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ duration: 0.9 }}
              className="relative hidden lg:block"
            >

              <div className="relative max-w-[470px] mx-auto">

                {/* Main card */}
                <div className="relative bg-[#f8faff] border border-gray-200 rounded-[32px] p-8 shadow-[0_25px_80px_rgba(15,23,42,0.07)]">

                  <div className="flex items-center justify-between mb-12">

                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-[2px]">
                        The community
                      </p>

                      <h3 className="text-2xl font-bold mt-2">
                        Your next chapter.
                      </h3>
                    </div>

                    <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center">
                      <FiMove size={20} />
                    </div>

                  </div>

                  {/* Visual blocks */}
                  <div className="grid grid-cols-2 gap-4 mb-4">

                    <div className="bg-white border border-gray-100 rounded-2xl p-5">
                      <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-5">
                        <FiUsers size={21} />
                      </div>

                      <h4 className="font-semibold text-lg">
                        Connect
                      </h4>

                      <p className="text-xs text-gray-400 mt-1">
                        Meet new people
                      </p>
                    </div>

                    <div className="bg-[#171717] text-white rounded-2xl p-5">
                      <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center mb-5">
                        <FiCode size={21} />
                      </div>

                      <h4 className="font-semibold text-lg">
                        Build
                      </h4>

                      <p className="text-xs text-gray-400 mt-1">
                        Create something new
                      </p>
                    </div>

                  </div>

                  <div className="bg-white border border-gray-100 rounded-2xl p-5 flex items-center gap-4">

                    <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center shrink-0">
                      <FiMessageCircle size={22} />
                    </div>

                    <div>
                      <h4 className="font-semibold">
                        Share your ideas
                      </h4>

                      <p className="text-xs text-gray-400 mt-1">
                        Your voice matters here.
                      </p>
                    </div>

                    <FiArrowUpRight className="ml-auto text-gray-400" size={20} />

                  </div>

                  {/* Bottom */}
                  <div className="mt-8 pt-5 border-t border-gray-200 flex justify-between items-center">

                    <span className="text-xs text-gray-400">
                      Made for curious minds
                    </span>

                    <span className="text-xs font-semibold text-blue-600">
                      SIRAJVERSE
                    </span>

                  </div>

                </div>

                {/* Floating accent */}
                <div className="absolute -top-5 -right-5 w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-200 rotate-6">
                  <FiZap size={23} />
                </div>

                <div className="absolute -bottom-5 -left-5 bg-white border border-gray-200 shadow-lg rounded-2xl px-5 py-3">

                  <p className="text-xs text-gray-400">
                    A place to
                  </p>

                  <p className="text-sm font-bold">
                    Learn & Grow.
                  </p>

                </div>

              </div>

            </motion.div>

          </div>

        </section>

        {/* Features */}
        <section className="border-t border-gray-100 pt-12 pb-16">

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">

            <div>

              <p className="text-xs font-semibold uppercase tracking-[3px] text-blue-600 mb-3">
                What you can do
              </p>

              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                More than just a community.
              </h2>

            </div>

            <p className="text-sm text-gray-400 max-w-sm leading-6">
              Everything you need to express yourself, discover
              opportunities and grow together.
            </p>

          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="grid md:grid-cols-3 gap-5"
          >

            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <motion.div
                  variants={itemVariants}
                  key={feature.number}
                  whileHover={{ y: -6 }}
                  className="group bg-white border border-gray-200 rounded-2xl p-7 hover:border-blue-200 hover:shadow-[0_15px_40px_rgba(15,23,42,0.06)] transition-all duration-300"
                >

                  <div className="flex justify-between items-center mb-10">

                    <span className="text-xs font-semibold tracking-widest text-gray-400">
                      {feature.number}
                    </span>

                    <div className="w-11 h-11 rounded-xl bg-gray-50 group-hover:bg-blue-50 text-gray-700 group-hover:text-blue-600 flex items-center justify-center transition-colors">
                      <Icon size={21} />
                    </div>

                  </div>

                  <h3 className="text-xl font-bold mb-3">
                    {feature.title}
                  </h3>

                  <p className="text-sm text-gray-500 leading-7">
                    {feature.description}
                  </p>

                  <div className="mt-7 flex items-center gap-2 text-xs font-semibold text-blue-600">
                    Explore

                    <FiArrowUpRight size={15} />
                  </div>

                </motion.div>
              );
            })}

          </motion.div>

        </section>

        {/* Footer */}
        <footer className="min-h-[85px] border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-3 py-6">

          <div className="flex items-center gap-2">

            <FiCode size={17} className="text-gray-400" />

            <span className="text-sm font-bold">
              Sirajverse
            </span>

          </div>

          <p className="text-xs text-gray-400">
            © {new Date().getFullYear()} Sirajverse. All rights reserved.
          </p>

          <p className="text-xs text-gray-400 tracking-widest">
            CONNECT. CREATE. GROW.
          </p>

        </footer>

      </div>

    </main>
  );
}
