import React, {useState, useEffect} from "react";
import axios from "axios";

const getValidToken = () => {
  const token = localStorage.getItem("Admin");
  if (
    !token ||
    token === "undefined" ||
    token === "null" ||
    token.trim() === ""
  ) {
    return null;
  }
  return token;
};

function LikeButton({
  recipeId,
  liked,
  likesCount,
  setLiked,
  setLikesCount,
  onLikeSuccess,
  setError,
}) {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const checkIfLiked = async () => {
      try {
        const token = getValidToken();
        if (!token) {
          return;
        }
        const response = await axios.get(
          `https://chefconnect-backend-z065.onrender.com/api/users/recipe/like/${recipeId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        if (isMounted) {
          if (liked !== response.data.liked) {
            if (setLiked) setLiked(response.data.liked);
          }

          if (likesCount !== response.data.likesCount) {
            if (setLikesCount) setLikesCount(response.data.likesCount);
          }
        }
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("Admin");
        }
        console.error("Error Checking If Recipe Liked", err);
      }
    };

    if (recipeId) {
      checkIfLiked();
    }

    return () => {
      isMounted = false;
    };
  }, [recipeId]);

  const handleClick = async () => {
    if (loading) return;

    const token = getValidToken();
    if (!token) {
      setError("Please Login to Like the Recipe Post.");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.put(
        `https://chefconnect-backend-z065.onrender.com/api/users/recipe/like/${recipeId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.status === 200) {
        if (onLikeSuccess) {
          onLikeSuccess(response.data);
        } else {
          if (setLiked) setLiked(true);
          if (setLikesCount) setLikesCount(response.data.likesCount);
        }
      } else {
        console.error("Unexpected response status:", response.status);
        setError("Unexpected error occurred.");
      }
    } catch (err) {
      console.error("Error liking the recipe:", err);
      if (!err.response) {
        setError("Network error. Please make sure the server is running.");
      } else if (err.response.status === 401) {
        localStorage.removeItem("Admin");
        setError("Please Login to Like the Recipe Post.");
      } else if (err.response.status === 400) {
        setError(
          err.response.data?.message || "You have already liked this recipe.",
        );
      } else if (err.response.status === 404) {
        setError(err.response.data?.message || "Recipe not found.");
      } else {
        setError(err.response.data?.message || "An unexpected error occurred.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        onClick={handleClick}
        disabled={loading}
        className={`flex items-center justify-center px-4 py-2 text-white font-semibold rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105 active:scale-95 ${
          liked
            ? "bg-gradient-to-r from-green-500 to-green-700"
            : "bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800"
        } ${
          loading ? "opacity-60 cursor-not-allowed" : ""
        } focus:outline-none focus:ring-2 focus:ring-green-300`}
      >
        <span id="count" className="mr-2">
          {likesCount}
        </span>
        Like
      </button>
    </div>
  );
}

export default LikeButton;
