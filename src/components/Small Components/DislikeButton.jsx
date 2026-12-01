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

function DislikeButton({
  recipeId,
  disliked,
  dislikeCount,
  setDislikeCount,
  setDisliked,
  onDislikeSuccess,
  setError,
}) {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const checkIfDisliked = async () => {
      try {
        const token = getValidToken();
        if (!token) {
          return;
        }
        const response = await axios.get(
          `https://chefconnect-backend-z065.onrender.com/api/users/recipe/dislike/${recipeId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        if (isMounted) {
          if (disliked !== response.data.disliked) {
            if (setDisliked) setDisliked(response.data.disliked);
          }

          if (dislikeCount !== response.data.dislikeCount) {
            if (setDislikeCount) setDislikeCount(response.data.dislikeCount);
          }
        }
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("Admin");
        }
        console.error(
          "Error Checking If Recipe Disliked -> from Frontend",
          err,
        );
      }
    };

    if (recipeId) {
      checkIfDisliked();
    }

    return () => {
      isMounted = false;
    };
  }, [recipeId]);

  const handleClick = async () => {
    if (loading) return;

    const token = getValidToken();
    if (!token) {
      setError("Please Login to Dislike the Recipe Post.");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.put(
        `https://chefconnect-backend-z065.onrender.com/api/users/recipe/dislike/${recipeId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.status === 200) {
        if (onDislikeSuccess) {
          onDislikeSuccess(response.data);
        } else {
          if (setDisliked) setDisliked(true);
          if (setDislikeCount) setDislikeCount(response.data.dislikeCount);
        }
      } else {
        console.error("Unexpected response status:", response.status);
        setError("Unexpected error occurred.");
      }
    } catch (err) {
      console.error("Error disliking the recipe:", err);
      if (!err.response) {
        setError("Network error. Please make sure the server is running.");
      } else if (err.response.status === 401) {
        localStorage.removeItem("Admin");
        setError("Please Login to Dislike the Recipe Post.");
      } else if (err.response.status === 400) {
        setError(
          err.response.data?.message ||
            "You have already disliked this recipe.",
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
    <button
      onClick={handleClick}
      disabled={loading}
      className={`flex items-center justify-center px-4 py-2 text-white font-semibold rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105 active:scale-95 ${
        disliked
          ? "bg-gradient-to-r from-red-500 to-red-700"
          : "bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800"
      } ${
        loading ? "opacity-60 cursor-not-allowed" : ""
      } focus:outline-none focus:ring-2 focus:ring-red-300`}
    >
      <span id="count" className="mr-2">
        {dislikeCount}
      </span>
      Dislike
    </button>
  );
}

export default DislikeButton;
