import React, { useContext, useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import {
  User,
  MapPin,
  Calendar,
  Briefcase,
  GraduationCap,
  Award,
  Users,
  Mail,
  Copy,
  Check,
  UserPlus,
  Clock,
  UserCheck,
  ArrowLeft,
} from "lucide-react";
import { Userdatacontext } from "../Context/UserContext";
import { AuthUserContext } from "../Context/Authcontext";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function ViewProfile() {
  const { id } = useParams(); // /profile/:id  -> dusre user ki profile
  const { userdata, postdata } = useContext(Userdatacontext);
  const { serveruri } = useContext(AuthUserContext);
  const navigate = useNavigate();

  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);
  const [connStatus, setConnStatus] = useState("not-connected");
  const [connLoading, setConnLoading] = useState(false);

  const myId = userdata?.user?._id;
  // /profile ya /profile/<apni id> => apni profile
  const isOwnProfile = !id || id === myId;

  // Profile load karo (apni ya dusre ki)
  useEffect(() => {
    let cancelled = false;

    const loadProfile = async () => {
      setNotFound(false);

      if (isOwnProfile) {
        if (userdata?.user) {
          setProfileData(userdata.user);
          setLoading(false);
        }
        return;
      }

      try {
        setLoading(true);
        const res = await axios.get(`${serveruri}/api/profile/${id}`, {
          withCredentials: true,
        });
        if (!cancelled) setProfileData(res.data.user);
      } catch (error) {
        console.error("Profile load error:", error);
        if (!cancelled) {
          setProfileData(null);
          setNotFound(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadProfile();
    window.scrollTo({ top: 0 });

    return () => {
      cancelled = true;
    };
  }, [id, isOwnProfile, userdata, serveruri]);

  // Connection status (sirf dusre user ke liye)
  useEffect(() => {
    if (isOwnProfile || !id || !myId) return;

    if (userdata?.user?.connection?.includes(id)) {
      setConnStatus("accepted");
      return;
    }

    let cancelled = false;
    axios
      .get(`${serveruri}/api/connections/getstatus/${id}`, {
        withCredentials: true,
      })
      .then((res) => {
        if (!cancelled) setConnStatus(res.data.status || "not-connected");
      })
      .catch(() => {
        if (!cancelled) setConnStatus("not-connected");
      });

    return () => {
      cancelled = true;
    };
  }, [id, isOwnProfile, myId, serveruri, userdata]);

  const handleConnect = async () => {
    if (connLoading) return;
    try {
      setConnLoading(true);
      await axios.get(`${serveruri}/api/connections/send/${id}`, {
        withCredentials: true,
      });
      setConnStatus("pending");
    } catch (error) {
      console.error("Connect error:", error);
      if (error.response?.data?.message === "Request already exists") {
        setConnStatus("pending");
      }
    } finally {
      setConnLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!profileData?._id) return;
    try {
      await navigator.clipboard.writeText(profileData._id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  const handleShowPosts = () => navigate("/userpost");

  const formatDate = (dateString) => {
    if (!dateString) return "Present";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getInitials = (firstname, lastname) =>
    `${firstname?.charAt(0) || ""}${lastname?.charAt(0) || ""}`.toUpperCase();

  const hasItems = (array) => Array.isArray(array) && array.length > 0;

  // Is user ki posts ki ginti (already loaded postdata se)
  const postsCount = Array.isArray(postdata)
    ? postdata.filter((p) => p.author?._id === profileData?._id).length
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center pt-40">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (!profileData || notFound) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center pt-40 px-4">
          <div className="text-center">
            <User className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h2 className="text-xl font-medium text-gray-900 mb-2">
              {notFound ? "User not found" : "No Profile Data"}
            </h2>
            <p className="text-gray-600 mb-5">
              {notFound
                ? "This profile does not exist or was removed."
                : "Unable to load profile information."}
            </p>
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 px-5 py-2 border border-gray-800 text-gray-800 rounded-full text-sm font-medium hover:bg-gray-800 hover:text-white transition"
            >
              <ArrowLeft className="h-4 w-4" />
              Go back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="relative mt-[100px] md:mt-[60px]">
        <div className="h-40 sm:h-48 md:h-56 lg:h-64 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 overflow-hidden">
          {profileData.coverimg ? (
            <img
              src={profileData.coverimg}
              alt="Cover"
              className="w-full h-full object-fill"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800"></div>
          )}
        </div>

        <div className="absolute -bottom-12 md:-bottom-16 left-4 md:left-8">
          <div className="relative">
            {profileData.profileimg ? (
              <img
                src={profileData.profileimg}
                alt={`${profileData.firstname} ${profileData.lastname}`}
                className="w-20 h-20 md:w-28 md:h-28 lg:w-32 lg:h-32 rounded-full border-4 border-white bg-white object-cover"
              />
            ) : (
              <div className="w-20 h-20 md:w-28 md:h-28 lg:w-32 lg:h-32 rounded-full border-4 border-white bg-blue-600 flex items-center justify-center">
                <span className="text-white text-xl md:text-2xl lg:text-3xl font-bold">
                  {getInitials(profileData.firstname, profileData.lastname)}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 pt-16 md:pt-20 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
          <div className="lg:col-span-2 space-y-4 md:space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-6">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-4">
                <div className="mb-3 md:mb-0">
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                    {profileData.firstname} {profileData.lastname}
                  </h1>
                  <p className="text-gray-600 mb-2 text-sm md:text-base">
                    @{profileData.username}
                  </p>
                  <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-4 text-sm text-gray-500">
                    {profileData.email && (
                      <div className="flex items-center gap-1">
                        <Mail className="h-4 w-4" />
                        <span className="truncate">{profileData.email}</span>
                      </div>
                    )}
                    {profileData.location && (
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {profileData.location}
                      </div>
                    )}
                    {profileData.gender && (
                      <div className="flex items-center gap-1">
                        <User className="h-4 w-4" />
                        {profileData.gender}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-start md:items-end gap-3 self-start md:self-auto">
                  <div className="flex items-center gap-1 text-sm text-gray-500">
                    <Users className="h-4 w-4" />
                    {profileData.connection?.length || 0} connections
                  </div>

                  {/* Connect button - sirf dusre user ki profile par */}
                  {!isOwnProfile && (
                    <>
                      {connStatus === "accepted" && (
                        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gray-200 text-gray-800 text-sm font-medium">
                          <UserCheck className="h-4 w-4" />
                          Connected
                        </span>
                      )}
                      {connStatus === "pending" && (
                        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-gray-400 text-gray-600 text-sm font-medium">
                          <Clock className="h-4 w-4" />
                          Request Pending
                        </span>
                      )}
                      {(connStatus === "not-connected" ||
                        connStatus === "rejected") && (
                        <button
                          onClick={handleConnect}
                          disabled={connLoading}
                          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-black text-black text-sm font-medium hover:bg-black hover:text-white transition-all duration-300 disabled:opacity-60"
                        >
                          <UserPlus className="h-4 w-4" />
                          {connLoading ? "Sending..." : "Connect"}
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>

              {profileData.headline && (
                <div className="border-t pt-4">
                  <p className="text-gray-700 italic leading-relaxed text-sm md:text-base">
                    "{profileData.headline}"
                  </p>
                </div>
              )}
            </div>

            {hasItems(profileData.skills) && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Award className="h-5 w-5 text-blue-600" />
                  <h2 className="text-lg md:text-xl font-semibold text-gray-900">
                    Skills
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {profileData.skills.map((skill, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 md:px-3 md:py-1 bg-blue-100 text-blue-800 rounded-full text-xs md:text-sm font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {hasItems(profileData.experience) && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-6">
                <div className="flex items-center gap-2 mb-4 md:mb-6">
                  <Briefcase className="h-5 w-5 text-blue-600" />
                  <h2 className="text-lg md:text-xl font-semibold text-gray-900">
                    Experience
                  </h2>
                </div>
                <div className="space-y-4 md:space-y-6">
                  {profileData.experience.map((exp, index) => (
                    <div
                      key={index}
                      className="relative pl-6 border-l-2 border-blue-100"
                    >
                      <div className="absolute -left-2 top-0 w-3 h-3 md:w-4 md:h-4 bg-blue-600 rounded-full mt-2"></div>
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1 text-base md:text-lg">
                          {exp.title || "Untitled Position"}
                        </h3>
                        <p className="text-blue-600 font-medium mb-2 text-sm md:text-base">
                          {exp.company || "Unknown Company"}
                        </p>
                        {(exp.startDate || exp.endDate) && (
                          <div className="flex items-center gap-2 text-gray-500 text-xs md:text-sm mb-2">
                            <Calendar className="h-3 w-3 md:h-4 md:w-4" />
                            <span>
                              {formatDate(exp.startDate)} -{" "}
                              {formatDate(exp.endDate)}
                            </span>
                          </div>
                        )}
                        {exp.description && (
                          <p className="text-gray-600 text-xs md:text-sm leading-relaxed">
                            {exp.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {hasItems(profileData.education) && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-6">
                <div className="flex items-center gap-2 mb-4 md:mb-6">
                  <GraduationCap className="h-5 w-5 text-blue-600" />
                  <h2 className="text-lg md:text-xl font-semibold text-gray-900">
                    Education
                  </h2>
                </div>
                <div className="space-y-4 md:space-y-6">
                  {profileData.education.map((edu, index) => (
                    <div
                      key={index}
                      className="relative pl-6 border-l-2 border-blue-100"
                    >
                      <div className="absolute -left-2 top-0 w-3 h-3 md:w-4 md:h-4 bg-blue-600 rounded-full mt-2"></div>
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1 text-base md:text-lg">
                          {edu.college || "Unknown Institution"}
                        </h3>
                        <p className="text-blue-600 font-medium mb-2 text-sm md:text-base">
                          {edu.degree || "Unknown Degree"}
                        </p>
                        {(edu.startDate || edu.endDate) && (
                          <div className="flex items-center gap-2 text-gray-500 text-xs md:text-sm mb-2">
                            <Calendar className="h-3 w-3 md:h-4 md:w-4" />
                            <span>
                              {formatDate(edu.startDate)} -{" "}
                              {formatDate(edu.endDate)}
                            </span>
                          </div>
                        )}
                        {edu.field && (
                          <p className="text-gray-600 text-xs md:text-sm">
                            {edu.field}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4 md:space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-6">
              <h2 className="text-lg md:text-xl font-semibold text-gray-900 mb-3 md:mb-4">
                Account Details
              </h2>
              <div className="space-y-2 md:space-y-3">
                <div>
                  <span className="text-xs md:text-sm text-gray-500 block">
                    Member Since
                  </span>
                  <span className="text-gray-900 font-medium text-sm md:text-base">
                    {formatDate(profileData.createdAt)}
                  </span>
                </div>
                <div>
                  <span className="text-xs md:text-sm text-gray-500 block">
                    Last Updated
                  </span>
                  <span className="text-gray-900 font-medium text-sm md:text-base">
                    {formatDate(profileData.updatedAt)}
                  </span>
                </div>
                <div>
                  <span className="text-xs md:text-sm text-gray-500 block">
                    Profile ID
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-900 font-mono text-xs break-all">
                      {profileData._id}
                    </span>
                    <button
                      onClick={handleCopy}
                      className="p-1.5 rounded-md hover:bg-gray-100 transition"
                      title="Copy ID"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-green-600" />
                      ) : (
                        <Copy className="w-4 h-4 text-gray-600" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-6">
              <h2 className="text-lg md:text-xl font-semibold text-gray-900 mb-3 md:mb-4">
                Profile Stats
              </h2>
              <div className="space-y-3 md:space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 text-sm md:text-base">Skills</span>
                  <span className="font-semibold text-blue-600 text-sm md:text-base">
                    {profileData.skills?.length || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 text-sm md:text-base">Experience</span>
                  <span className="font-semibold text-blue-600 text-sm md:text-base">
                    {profileData.experience?.length || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 text-sm md:text-base">Education</span>
                  <span className="font-semibold text-blue-600 text-sm md:text-base">
                    {profileData.education?.length || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 text-sm md:text-base">Connections</span>
                  <span className="font-semibold text-blue-600 text-sm md:text-base">
                    {profileData.connection?.length || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 text-sm md:text-base">Posts</span>
                  <span className="font-semibold text-blue-600 text-sm md:text-base">
                    {postsCount}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-center gap-3 flex-wrap px-4">
        {isOwnProfile ? (
          <button
            onClick={handleShowPosts}
            className="mb-10 px-5 py-2 border border-gray-800 text-gray-800 rounded-full font-medium text-sm md:text-base hover:bg-gray-800 hover:text-white transition duration-300 ease-in-out shadow-sm"
          >
            Show all posts
          </button>
        ) : (
          <button
            onClick={() => navigate(-1)}
            className="mb-10 inline-flex items-center gap-2 px-5 py-2 border border-gray-800 text-gray-800 rounded-full font-medium text-sm md:text-base hover:bg-gray-800 hover:text-white transition duration-300 ease-in-out shadow-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Go back
          </button>
        )}
      </div>

      <div className="mt-10">
        <Footer />
      </div>
    </div>
  );
}