export const courseLibrary = [
  {
    id: "fullstack",
    title: "Full Stack Development",
    aliases: ["full stack developer", "full stack development", "fullstack", "mern stack"],
    category: "Web Development",
    description: "Learn HTML, CSS, JavaScript, React, Node.js and MongoDB.",
    image: "/images/Full-stack.webp",
    duration: "6 Months",
    lectures: ["fs-1", "fs-2", "fs-3"],
  },
  {
    id: "aws",
    title: "AWS Cloud Computing",
    aliases: ["aws", "aws cloud", "aws cloud computing", "amazon web services"],
    category: "Cloud Computing",
    description: "Learn cloud computing, IAM, EC2, S3 and AWS services.",
    image: "/images/aws.webp",
    duration: "3 Months",
    lectures: ["aws-1", "aws-2", "aws-3"],
  },
  {
    id: "azure",
    title: "Microsoft Azure Cloud",
    aliases: ["azure", "microsoft azure", "microsoft azure cloud", "azure cloud"],
    category: "Cloud Computing",
    description: "Learn Azure virtual networks, storage and deployments.",
    image: "/images/Azure.webp",
    duration: "3 Months",
    lectures: ["az-1", "az-2", "az-3"],
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity Fundamentals",
    aliases: ["cybersecurity", "cyber security", "cybersecurity fundamentals", "ethical hacking"],
    category: "Security",
    description: "Learn threat analysis, network defense and access controls.",
    image: "/images/cybernf.webp",
    duration: "4 Months",
    lectures: ["sec-1", "sec-2", "sec-3"],
  },
  {
    id: "digitalmarketing",
    title: "Digital Marketing",
    aliases: ["digital marketing", "digital marketing course", "online marketing"],
    category: "Marketing",
    description: "Learn digital marketing fundamentals.",
    image: "",
    duration: "Course",
    lectures: ["dm-1", "dm-2"],
  },
  {
    id: "english",
    title: "English Speaking",
    aliases: ["english speaking", "spoken english", "english communication", "english speaking course"],
    category: "Communication Skills",
    description: "Improve English speaking and communication skills.",
    image: "",
    duration: "Course",
    lectures: ["eng-1", "eng-2", "eng-3"],
  },
  {
    id: "itinfrapro",
    title: "IT Infra Pro",
    aliases: ["it infra pro", "it infrastructure", "infrastructure", "it infrastructure pro"],
    category: "IT Infrastructure",
    description: "Learn IT infrastructure and networking fundamentals.",
    image: "",
    duration: "Course",
    lectures: ["it-1", "it-2", "it-3"],
  },
  {
    id: "linux",
    title: "Linux",
    aliases: ["linux", "linux operating system", "linux administration"],
    category: "Operating System",
    description: "Learn Linux commands and administration.",
    image: "",
    duration: "Course",
    lectures: ["linux-1", "linux-2", "linux-3"],
  },
  {
    id: "programming",
    title: "Programming Language",
    aliases: ["programming", "programming language", "programming languages", "coding", "java programming"],
    category: "Programming",
    description: "Learn programming fundamentals and coding.",
    image: "",
    duration: "Course",
    lectures: ["prog-1", "prog-2", "prog-3"],
  },
  {
    id: "cloud",
    title: "Cloud Computing",
    aliases: ["cloud computing", "cloud", "cloud technology"],
    category: "Cloud Computing",
    description: "Learn cloud computing technologies.",
    image: "",
    duration: "Course",
    lectures: ["cloud-1", "cloud-2", "cloud-3"],
  },
];

export const normalizeCourseName = (value) => {
  if (typeof value === "object" && value !== null) {
    value = value.name || value.title || "";
  }

  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
};

export const getAssignedCourse = (studentCourse) => {
  const normalizedName = normalizeCourseName(studentCourse);

  if (!normalizedName || normalizedName === "notassigned") {
    return null;
  }

  const matchedCourse = courseLibrary.find((course) =>
    course.aliases.some(
      (alias) => normalizeCourseName(alias) === normalizedName
    )
  );

  if (matchedCourse) return matchedCourse;

  const title =
    typeof studentCourse === "object"
      ? studentCourse.name || studentCourse.title
      : String(studentCourse);

  return {
    id: normalizedName,
    title: title || "Assigned Course",
    category: "Course",
    description: "Your assigned course.",
    image: "",
    duration: "Course",
    lectures: [],
  };
};

export const getStudentCourseProgress = (studentId, course) => {
  if (!studentId || !course) {
    return {
      completed: 0,
      total: course?.lectures?.length || 0,
      percentage: 0,
    };
  }

  try {
    const savedProgress = JSON.parse(
      localStorage.getItem(`nfskills_lecture_progress_${studentId}`) || "{}"
    );

    const total = course.lectures.length;

    const completed = course.lectures.filter(
      (lectureId) => savedProgress[lectureId] === true
    ).length;

    return {
      completed,
      total,
      percentage:
        total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  } catch (error) {
    console.error("Course Progress Error:", error);

    return {
      completed: 0,
      total: course.lectures.length,
      percentage: 0,
    };
  }
};