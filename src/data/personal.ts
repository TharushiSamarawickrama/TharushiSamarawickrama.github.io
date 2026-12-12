export const personal = {
  name: "Tharushi Samarawickrama",
  email: "tharushinawodya80@gmail.com",
  phone: "+94 74 377 1254",
  location: "Malabe, Sri Lanka",
  github: "https://github.com/TharushiSamarawickrama",
  linkedin: "https://www.linkedin.com/in/tharushi-samarawickrama-672795299",
  intro:
    "Passionate about building modern, responsive, and user-friendly web applications that solve real-world problems.",
  about: [
    "I am a passionate Full Stack Developer and an undergraduate at the Sri Lanka Institute of Information Technology (SLIIT), pursuing a BSc (Hons) in Information Technology. I have completed all my academic examinations and expect to graduate in March 2027.",
    "Throughout my academic journey, I have developed several software projects and contributed to research activities, gaining practical knowledge in software engineering and modern web technologies. I also have six months of hands-on experience as a Full Stack Developer Intern, working on real-world web applications.",
    "I am passionate about creating efficient, scalable, and user-friendly digital solutions. My career goal is to become a skilled Full Stack Web Developer while continuously expanding my technical expertise and contributing to meaningful software projects.",
  ],
};
export const settings = {
  cvPdf: null as string | null,
  profileImage: "images/profile/Tharushiii.webp",
};
export const asset = (path: string) =>
  `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
