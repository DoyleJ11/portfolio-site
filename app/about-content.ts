// Add your images to public/images/about/, then update this list.
// Paths start at /images/about/ (leave "public" out of the URL).
export const aboutPhotos = [
  {
    src: "/images/about/portrait-placeholder.svg",
    alt: "Illustrated placeholder for a photo of Jackson.",
    caption: "A little life outside of code.",
    position: "50% 50%",
  },
  {
    src: "/images/about/workshop-placeholder.svg",
    alt: "Illustrated placeholder for a photo of Jackson in the workshop.",
    caption: "Making something by hand.",
    position: "50% 50%",
  },
  {
    src: "/images/about/everyday-placeholder.svg",
    alt: "Illustrated placeholder for an everyday photo of Jackson.",
    caption: "Always learning something new.",
    position: "50% 50%",
  },
] satisfies { src: string; alt: string; caption: string; position: string }[];

export const aboutEducation = {
  school: "Western Governors University",
  degree: "Bachelor’s in Software Engineering",
};

export const photoIntervalMs = 6000;
