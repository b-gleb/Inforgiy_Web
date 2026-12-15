import { addDays, format } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSwipeable } from "react-swipeable";

// Custom components
import BranchSelector from "@/components/BranchSelector";
import PageSelector from "@/components/PageSelector";
// API
import { useDeleteRota, useFetchRota, usePutRota } from "@/hooks/rotaHooks";
import { useAuth } from "@/hooks/useAuth";
import RotaSlotContainer from "@/pages/rota/components/RotaSlot/RotaSlotContainer";
import UserDutiesContainer from "./rota/components/UserDuties/UserDutiesContainer";

// CSS
import "@/styles/App.css";

// Lazy Loading
const UserSearchContainer = lazy(
  () => import("@/components/UserSearch/UserSearchContainer")
);
const PersonalStats = lazy(() => import("@/pages/statistics/personal/PersonalStats.jsx"));
const Lottie = lazy(() => import("lottie-react"));

function Main() {
  const navigate = useNavigate();
  const location = useLocation();

  const { userId, departments } = useAuth();

  const [today] = useState(() => format(new Date(), "yyyy-MM-dd"));
  const [date, setDate] = useState(
    sessionStorage.getItem("date") || format(new Date(), "yyyy-MM-dd")
  );
  const [branch, setBranch] = useState(sessionStorage.getItem("branch"));
  const [showRota, setShowRota] = useState(true);
  const [showStatDropdown, setShowStatDropdown] = useState(false);
  const [showPersonalStats, setShowPersonalStats] = useState(false);
  const isFirstMount = useRef(true);
  const [swipeDirection, setSwipeDirection] = useState("left");

  // User Management
  const [showUserManagement, setShowUserManagement] = useState(false);
  const handleUserManagementClose = useCallback(() => {
    setShowUserManagement(false);
  }, []);

  // Animations
  const [animationDataShrug, setAnimationDataShrug] = useState(null);

  // Default branch: first of the user's departments, persisted in sessionStorage
  useEffect(() => {
    const departmentIds = Object.keys(departments);
    if (departmentIds.length > 0 && !sessionStorage.getItem("branch")) {
      setBranch(departmentIds[0]);
      sessionStorage.setItem("branch", departmentIds[0]);
    }
  }, [departments]);

  const currentDepartment = departments[branch];

  const {
    data: rotaData,
    isError: isRotaError,
    error: rotaError
  } = useFetchRota({ departmentId: branch, date });

  const { data: secondaryRotaData } = useFetchRota(
    { departmentId: "gp", date },
    { enabled: branch === "di" }
  );

  useEffect(() => {
    if (rotaError?.status !== 404) return;

    const controller = new AbortController();

    import("@/assets/shrug.json").then(module => {
      if (!controller.signal.aborted) {
        setAnimationDataShrug(module.default);
      }
    });

    return () => controller.abort();
  }, [rotaError]);

  // Prevent page refresh to trigger main page opening with the wrong state
  useEffect(() => {
    const { showUserManagement, ...rest } = location.state || {};

    if (showUserManagement) {
      setShowUserManagement(showUserManagement);
    }

    if (showUserManagement) {
      navigate(location.pathname, {
        replace: true,
        state: rest
      });
    }
  }, [navigate, location.state, location.pathname]);

  // Prevent main page from scorlling when a pop-up is open on top
  useEffect(() => {
    if (showUserManagement || showPersonalStats) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  }, [showUserManagement, showPersonalStats]);

  useEffect(() => {
    const handleBackClick = () => {
      setShowPersonalStats(false);
    };

    if (showPersonalStats) {
      window.Telegram.WebApp.BackButton.onClick(handleBackClick);
      window.Telegram.WebApp.BackButton.show();
    } else {
      window.Telegram.WebApp.BackButton.offClick(handleBackClick);
      window.Telegram.WebApp.BackButton.hide();
    }
  }, [showPersonalStats]);

  // Telegram environment setup (theme, expand, last login)
  useEffect(() => {
    const storeLastLogin = () => {
      const currentDateTime = new Date().toISOString();
      window.Telegram.WebApp.CloudStorage.setItem(
        "lastLogin",
        currentDateTime,
        (err, success) => {
          if (err) {
            console.error("Error storing last login:", err);
          } else if (success) {
            console.log("Last login time successfully stored:", currentDateTime);
          }
        }
      );
    };

    sessionStorage.setItem("theme", window.Telegram.WebApp.colorScheme || "light");

    if (window.Telegram.WebApp.isVersionAtLeast("6.9")) {
      storeLastLogin();
    }

    if (window.Telegram.WebApp.isVersionAtLeast("7.7")) {
      window.Telegram.WebApp.disableVerticalSwipes();
      window.Telegram.WebApp.expand();
    }
  }, []);

  const swipeHandlers = useSwipeable({
    onSwipedLeft: () => {
      const newDate = format(addDays(new Date(date), 1), "yyyy-MM-dd");
      setDate(newDate);
      sessionStorage.setItem("date", newDate);
      setSwipeDirection("left");
      setShowRota(false);
      setTimeout(() => {
        setShowRota(true);
      }, 400);
      isFirstMount.current = false;
    },

    onSwipedRight: () => {
      const newDate = format(addDays(new Date(date), -1), "yyyy-MM-dd");
      setDate(newDate);
      sessionStorage.setItem("date", newDate);
      setSwipeDirection("right");
      setShowRota(false);
      setTimeout(() => {
        setShowRota(true);
      }, 400);
      isFirstMount.current = false;
    },
    delta: 75
  });

  const animationVariants = {
    initial: direction =>
      isFirstMount.current
        ? false
        : {
            x: direction === "left" ? "100%" : "-100%",
            opacity: 0
          },
    animate: {
      x: 0,
      opacity: 1,
      transition: { duration: 0.4, ease: "easeOut" }
    },
    exit: direction => ({
      x: direction === "left" ? "-100%" : "100%",
      opacity: 0,
      transition: { duration: 0.4, ease: "easeOut" }
    })
  };

  // API mutations
  const putRota = usePutRota();
  const deleteRota = useDeleteRota();

  return (
    <div className={`app ${sessionStorage.getItem("theme") || "light"}`}>
      <h1 className="text-3xl font-bold mb-2 dark:text-slate-100">График</h1>

      {Object.keys(departments).length >= 2 && (
        <BranchSelector
          userBranches={departments}
          branch={branch}
          onClick={key => {
            setBranch(key);
            sessionStorage.setItem("branch", key);
            window.Telegram.WebApp.HapticFeedback.impactOccurred("medium");
          }}
        />
      )}

      {Object.keys(departments).length > 0 && (
        <PageSelector
          date={date}
          onDateChange={newDate => {
            setDate(newDate);
            sessionStorage.setItem("date", newDate);
          }}
          branch={branch}
          isRotaAdmin={currentDepartment?.isAdmin ?? false}
          maxDuties={currentDepartment?.maxDuties}
          navigate={navigate}
          showStatDropdown={showStatDropdown}
          setShowStatDropdown={setShowStatDropdown}
          onShowPersonalStats={() => setShowPersonalStats(true)}
          onShowUserManagement={() => {
            setShowUserManagement(true);
            window.Telegram.WebApp.HapticFeedback.impactOccurred("medium");
          }}
        />
      )}

      <UserDutiesContainer departmentId={branch} userId={userId} />

      {isRotaError ? (
        <Suspense fallback={null}>
          <div className="size-7/12 mx-auto">
            <Lottie animationData={animationDataShrug} />
            <p className="text-center dark:text-white">
              График за этот день недоступен :(
            </p>
          </div>
        </Suspense>
      ) : (
        <AnimatePresence custom={swipeDirection}>
          {showRota && (
            <motion.div
              {...swipeHandlers}
              className="grid grid-cols-[repeat(1,1fr)] gap-1.25"
              key={date}
              custom={swipeDirection}
              variants={animationVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              {(rotaData ?? []).map((dutyHour, index) => (
                <RotaSlotContainer
                  key={dutyHour.label}
                  department={branch}
                  date={date}
                  timeSlot={index}
                  label={dutyHour.label}
                  users={dutyHour.users}
                  secondaryUsers={
                    branch === "di" && date === today
                      ? secondaryRotaData?.[index]?.users
                      : undefined
                  }
                  canAddSelf={
                    date >= today &&
                    userId !== null &&
                    !dutyHour.users.some(user => user.id === userId)
                  }
                  canAddOthers={currentDepartment?.isAdmin ?? false}
                  canRemove={currentDepartment?.isAdmin ?? false}
                  onRemove={(removeUserId, timeSlot) => {
                    deleteRota.mutate(
                      {
                        departmentId: branch,
                        date,
                        timeSlot,
                        userId: removeUserId
                      },
                      {
                        onSuccess: () => {
                          window.Telegram.WebApp.HapticFeedback.impactOccurred("light");
                        }
                      }
                    );
                  }}
                  onAddSelf={timeSlot => {
                    putRota.mutate(
                      {
                        departmentId: branch,
                        date,
                        timeSlot,
                        userId
                      },
                      {
                        onSuccess: () => {
                          window.Telegram.WebApp.HapticFeedback.impactOccurred("light");
                        }
                      }
                    );
                  }}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {showUserManagement && (
        <Suspense fallback={null}>
          <UserSearchContainer
            department={branch}
            showAddUserButton={true}
            onSelectUser={userObj => {
              window.Telegram.WebApp.BackButton.offClick(handleUserManagementClose);
              window.Telegram.WebApp.HapticFeedback.impactOccurred("light");
              navigate("./profile", {
                state: {
                  branch,
                  editingUser: userObj
                }
              });
            }}
            onAddUser={() => {
              window.Telegram.WebApp.HapticFeedback.impactOccurred("medium");
              navigate("./profile", {
                state: {
                  branch,
                  editingUser: { id: null, username: "@", color: 0 }
                }
              });
            }}
            onClose={handleUserManagementClose}
          />
        </Suspense>
      )}

      {showPersonalStats && (
        <Suspense fallback={null}>
          <div className="popup">
            <PersonalStats branch={branch} userId={userId} />
          </div>
        </Suspense>
      )}
    </div>
  );
}

export default Main;
