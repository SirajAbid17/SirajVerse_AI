import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import axios from "axios";
import { AuthUserContext } from "./Authcontext";

export const Userdatacontext = createContext();

export default function UserContext({ children }) {
  const [userdata, setData] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [edit, setedit] = useState(false);
  const [postdata, setpostdata] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [savedIds, setSavedIds] = useState([]);
  const [savedLoading, setSavedLoading] = useState(true);
  const savingRef = useRef(new Set());
  const { serveruri } = useContext(AuthUserContext);

  const getusers = useCallback(async () => {
    try {
      const { data } = await axios.get(`${serveruri}/api/currentuser`, { withCredentials: true });
      setData({ ...data, _id: data.user._id });
    } catch (error) {
      console.log(error);
      setData(null);
    } finally {
      setAuthLoading(false);
    }
  }, [serveruri]);

  // userdata._id hamesha mojood rahe (like blue isi se hota hai).
  // Login response mein user nahi hota, to current user dobara mangwate hain.
  const setuserdata = useCallback(
    (data) => {
      if (!data) return setData(null);
      if (!data.user) return getusers();
      setData({ ...data, _id: data.user._id });
    },
    [getusers]
  );

  useEffect(() => {
    getusers();
  }, [getusers]);

  const userId = userdata?._id;

  useEffect(() => {
    if (!userId) {
      setpostdata([]);
      return;
    }
    setPostsLoading(true);
    axios
      .get(`${serveruri}/api/posts`, { withCredentials: true })
      .then((res) => setpostdata(res.data))
      .catch((error) => console.log(error))
      .finally(() => setPostsLoading(false));
  }, [userId, serveruri]);

  // Saved posts database se
  useEffect(() => {
    setSavedIds([]);
    if (!userId) return;

    let cancelled = false;
    setSavedLoading(true);
    axios
      .get(`${serveruri}/api/saved`, { withCredentials: true })
      .then((res) => {
        if (!cancelled) setSavedIds(res.data.savedIds || []);
      })
      .catch((error) => console.log(error))
      .finally(() => {
        if (!cancelled) setSavedLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userId, serveruri]);

  // Save / unsave: UI foran update, error par wapas
  const toggleSave = useCallback(
    async (postId) => {
      if (savedLoading || savingRef.current.has(postId)) return null;
      savingRef.current.add(postId);

      const wasSaved = savedIds.includes(postId);
      const add = (ids) => [postId, ...ids.filter((id) => id !== postId)];
      const remove = (ids) => ids.filter((id) => id !== postId);
      setSavedIds(wasSaved ? remove : add);

      try {
        await axios({
          method: wasSaved ? "delete" : "put",
          url: `${serveruri}/api/posts/${postId}/save`,
          withCredentials: true,
        });
        return { ok: true, saved: !wasSaved };
      } catch (error) {
        setSavedIds(wasSaved ? add : remove);
        return {
          ok: false,
          message: error.response?.data?.message || "Failed to update saved posts",
        };
      } finally {
        savingRef.current.delete(postId);
      }
    },
    [savedIds, savedLoading, serveruri]
  );

  const value = {
    userdata,
    setuserdata,
    authLoading,
    edit,
    setedit,
    postdata,
    setpostdata,
    postsLoading,
    savedIds,
    savedLoading,
    toggleSave,
  };

  return <Userdatacontext.Provider value={value}>{children}</Userdatacontext.Provider>;
}