// Add your images to public/images/about/, then update this list.
// Paths start at /images/about/ (leave "public" out of the URL).
export const aboutPhotos = [
  {
    src: "/images/about/about-1.jpg",
    alt: "Photo of Jackson smiling at dinner",
    caption: "A little life outside of code.",
    position: "50% 50%",
  },
  {
    src: "/images/about/about-2.JPG",
    alt: "Photo of Jackson hiking Mt Rainier",
    caption: "Hiking Mt. Rainier!",
    position: "50% 50%",
  },
  {
    src: "/images/about/about-3.JPG",
    alt: "Photo of Jackson sitting on a rock viewing a scenic landscape",
    caption: "Enjoying the beautiful PNW!",
    position: "50% 50%",
  },
] satisfies { src: string; alt: string; caption: string; position: string }[];

export const aboutEducation = {
  school: "Western Governors University",
  degree: "Bachelor’s in Software Engineering",
};

export const photoIntervalMs = 6000;
