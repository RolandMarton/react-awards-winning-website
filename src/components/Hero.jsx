import clsx from "clsx";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/all";
import { TiLocationArrow } from "react-icons/ti";
import { useEffect, useRef, useState } from "react";

import Button from "./Button";
import VideoPreview from "./VideoPreview";
import { getFilmSrc, prefersReducedMotion } from "../motion";

gsap.registerPlugin(ScrollTrigger);

const LOADER_LIMIT_MS = 4000;
const GROWTH_LIMIT_S = 3;

const Hero = () => {
  const [currentIndex, setCurrentIndex] = useState(1);
  const [backgroundIndex, setBackgroundIndex] = useState(1);
  const [hasClicked, setHasClicked] = useState(false);

  const [arrivedFilms, setArrivedFilms] = useState(new Set());
  const [isWaitOver, setIsWaitOver] = useState(false);
  const [isLoaderGone, setIsLoaderGone] = useState(false);

  const totalVideos = 4;
  const loading = !isWaitOver && arrivedFilms.size < totalVideos - 1;

  const nextVdRef = useRef(null);
  const isGrowing = useRef(false);
  const isPressWaiting = useRef(false);

  // A film that fails counts as arrived: none of them may hold the page shut.
  const markArrived = (film) => {
    setArrivedFilms((prev) => new Set(prev).add(film));
  };

  useEffect(() => {
    const timer = setTimeout(() => setIsWaitOver(true), LOADER_LIMIT_MS);

    return () => clearTimeout(timer);
  }, []);

  const handleMiniVdClick = () => {
    // A press during the growth is kept and played right after it.
    if (isGrowing.current) {
      isPressWaiting.current = true;
      return;
    }

    isGrowing.current = true;
    setHasClicked(true);

    setCurrentIndex((prevIndex) => (prevIndex % totalVideos) + 1);
  };

  const finishGrowing = () => {
    if (!isGrowing.current) return;

    isGrowing.current = false;

    if (isPressWaiting.current) {
      isPressWaiting.current = false;
      handleMiniVdClick();
    }
  };

  // The background takes the new film only once the grown one covers it.
  const handleBackgroundMetadata = (event) => {
    // A film that stands still may never bring more than this on an iPhone.
    if (prefersReducedMotion()) markArrived("background");

    if (isGrowing.current) {
      event.target.currentTime = nextVdRef.current.currentTime;
    }
  };

  const handleBackgroundSeeked = () => {
    // A looping film also seeks, back to its start, while the next one grows.
    if (backgroundIndex === currentIndex) finishGrowing();
  };

  const handleBackgroundError = () => {
    markArrived("background");
    handleBackgroundSeeked();
  };

  useGSAP(
    () => {
      // Whatever the films do, the next press works again after this long.
      if (hasClicked) gsap.delayedCall(GROWTH_LIMIT_S, finishGrowing);

      if (hasClicked && prefersReducedMotion()) {
        gsap.set("#next-video", {
          visibility: "visible",
          width: "100%",
          height: "100%",
        });
        gsap.from("#next-video", {
          opacity: 0,
          duration: 0.4,
          onComplete: () => setBackgroundIndex(currentIndex),
        });
      } else if (hasClicked) {
        gsap.set("#next-video", { visibility: "visible" });
        gsap.to("#next-video", {
          transformOrigin: "center center",
          scale: 1,
          width: "100%",
          height: "100%",
          duration: 1,
          ease: "power1.inOut",
          onStart: () => nextVdRef.current.play(),
          onComplete: () => setBackgroundIndex(currentIndex),
        });
        gsap.from("#current-video", {
          transformOrigin: "center center",
          scale: 0,
          duration: 1.5,
          ease: "power1.inOut",
        });
      }
    },
    {
      dependencies: [currentIndex],
      revertOnUpdate: true,
    }
  );

  useGSAP(() => {
    if (prefersReducedMotion()) return;

    gsap.set("#video-frame", {
      clipPath: "polygon(14% 0, 72% 0, 88% 90%, 0 95%)",
      borderRadius: "0% 0% 40% 10%",
    });
    gsap.from("#video-frame", {
      clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
      borderRadius: "0% 0% 0% 0%",
      ease: "power1.inOut",
      scrollTrigger: {
        trigger: "#video-frame",
        start: "center center",
        end: "bottom center",
        scrub: 1,
      },
    });
  });

  const getVideoSrc = (index) => getFilmSrc(`videos/hero-${index}.mp4`);

  return (
    <div className="relative h-dvh w-screen overflow-x-hidden">
      {!isLoaderGone && (
        <div
          className={clsx(
            "flex-center absolute z-[100] h-dvh w-screen overflow-hidden bg-violet-50 transition-opacity duration-300 ease-in",
            !loading && "pointer-events-none opacity-0"
          )}
          onTransitionEnd={() => setIsLoaderGone(true)}
        >
          {/* https://uiverse.io/G4b413l/tidy-walrus-92 */}
          <div className="three-body">
            <div className="three-body__dot"></div>
            <div className="three-body__dot"></div>
            <div className="three-body__dot"></div>
          </div>
        </div>
      )}

      <div
        id="video-frame"
        className="relative z-10 h-dvh w-screen overflow-hidden rounded-lg bg-blue-75"
      >
        <div>
          <div className="mask-clip-path absolute-center absolute z-50 size-64 cursor-pointer overflow-hidden rounded-lg">
            <VideoPreview>
              <div
                onClick={handleMiniVdClick}
                className="origin-center scale-50 opacity-0 transition-all duration-500 ease-in hover:scale-100 hover:opacity-100"
              >
                <video
                  ref={nextVdRef}
                  src={getVideoSrc((currentIndex % totalVideos) + 1)}
                  loop
                  muted
                  playsInline
                  id="current-video"
                  className="size-64 origin-center scale-150 object-cover object-center"
                  onLoadedMetadata={() => markArrived("preview")}
                  onError={() => markArrived("preview")}
                />
              </div>
            </VideoPreview>
          </div>

          <video
            ref={nextVdRef}
            src={getVideoSrc(currentIndex)}
            loop
            muted
            playsInline
            id="next-video"
            className="absolute-center invisible absolute z-20 size-64 object-cover object-center"
            onLoadedMetadata={() => markArrived("next")}
            onError={() => markArrived("next")}
          />
          <video
            src={getVideoSrc(backgroundIndex)}
            autoPlay={!prefersReducedMotion()}
            loop
            muted
            playsInline
            className="absolute left-0 top-0 size-full object-cover object-center"
            onLoadedMetadata={handleBackgroundMetadata}
            onLoadedData={() => markArrived("background")}
            onSeeked={handleBackgroundSeeked}
            onError={handleBackgroundError}
          />
        </div>

        <h1 className="special-font hero-heading absolute bottom-5 right-5 z-40 text-blue-75">
          G<b>A</b>MING
        </h1>

        <div className="absolute left-0 top-0 z-40 size-full">
          <div className="mt-24 px-5 sm:px-10">
            <h1 className="special-font hero-heading text-blue-100">
              redefi<b>n</b>e
            </h1>

            <p className="mb-5 max-w-64 font-robert-regular text-blue-100">
              Enter the Metagame Layer <br /> Unleash the Play Economy
            </p>

            <Button
              id="watch-trailer"
              title="Watch trailer"
              leftIcon={<TiLocationArrow />}
              containerClass="bg-yellow-300 flex-center gap-1"
            />
          </div>
        </div>
      </div>

      <h1 className="special-font hero-heading absolute bottom-5 right-5 text-black">
        G<b>A</b>MING
      </h1>
    </div>
  );
};

export default Hero;
