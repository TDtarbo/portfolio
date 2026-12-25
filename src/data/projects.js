import pmtThumb from "../assets/projects/pmt/pm001.webp";
import irisThumb from "../assets/projects/iris/ir001.webp";
import ayurraThumb from "../assets/projects/thumbnails/proj05.webp";
import alertThumb from "../assets/projects/react_alert/ra007.webp";
import getawayThumb from "../assets/projects/thumbnails/getaway-driver.webp";
import learnUpThumb from "../assets/projects/thumbnails/proj01.webp";
import sizeSnapThumb from "../assets/projects/sizesnap/ss001.webp";
import vidCatchThumb from "../assets/projects/thumbnails/proj02.webp";
import fileFlowThumb from "../assets/projects/thumbnails/proj03.webp";

// Every project, in display order. My Work lists them all; the home page
// features the first four, which also need an `alt` and a `meta` line.
export const projects = [
  {
    image: pmtThumb,
    title: "PMT - Project Management Tool",
    link: "/mywork/PMT",
    alt: "PMT project management tool",
    meta: "Full-stack web app · Vibe coded",
  },
  {
    image: irisThumb,
    title: "IRIS - Semantic File Search CLI",
    link: "/mywork/Iris",
    alt: "IRIS semantic file search in a terminal",
    meta: "Command-line tool · Local AI search",
  },
  {
    image: ayurraThumb,
    title: "Ayurra Herbal - E-Commerce Storefront",
    link: "/mywork/Ayurra-Herbal",
    alt: "Ayurra Herbal storefront",
    meta: "Web development · E-commerce",
  },
  {
    image: alertThumb,
    title: "React Alert - NPM Package",
    link: "/mywork/React-Alert",
    alt: "React Alert npm package",
    meta: "React package · Open source",
  },
  {
    image: getawayThumb,
    title: "Getaway Driver: Car Chase",
    link: "/mywork/Getaway-Driver",
  },
  {
    image: learnUpThumb,
    title: "LearnUP - The Study Planner App",
    link: "/mywork/LearnUP",
  },
  {
    image: sizeSnapThumb,
    title: "SizeSnap - Desktop Image Resizer",
    link: "/mywork/SizeSnap",
  },
  {
    image: vidCatchThumb,
    title: "VidCatch - YouTube Video Downloader",
    link: "/mywork/VidCatch",
  },
  {
    image: fileFlowThumb,
    title: "FileFlow - Automatic File Organizer",
    link: "/mywork/FileFlow",
  },
];
