import Joi from "joi";

export const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errors = error.details.map((detail) => detail.message);
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors,
      });
    }

    next();
  };
};

// Common validation schemas
export const schemas = {
  register: Joi.object({
    name: Joi.string().required().min(2).max(100),
    email: Joi.string().email().required(),
    password: Joi.string().required().min(6),
    role: Joi.string()
      .valid(
        "USER",
        "MENTOR",
        "HIRING_PARTNER",
        "OTHER",
        "ADMIN",
        "SUPER_ADMIN"
      )
      .default("USER"),
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),

  createCategory: Joi.object({
    name: Joi.string().required().min(2).max(100),
    description: Joi.string().allow("").optional(),
    image: Joi.string().uri().allow(null).optional(),
  }),

  createCourse: Joi.object({
    title: Joi.string().required().min(3).max(200),
    description: Joi.string().required().min(10),
    shortDescription: Joi.string().allow("").optional(),
    category: Joi.string().required(),
    type: Joi.string().valid("text", "video").required(),
    thumbnail: Joi.string().uri().allow("", null).optional(),
    videoUrl: Joi.string().uri().allow("", null).optional(),
    duration: Joi.number().min(0).optional(),
    level: Joi.string()
      .valid("beginner", "intermediate", "advanced")
      .default("beginner"),
    price: Joi.number().min(0).default(0),
    isPaid: Joi.boolean().default(false),
    isPublished: Joi.boolean().optional(),
    tags: Joi.array().items(Joi.string()).optional(),
    syllabus: Joi.array()
      .items(
        Joi.object({
          title: Joi.string().required(),
          content: Joi.string().required(),
          order: Joi.number().required(),
        })
      )
      .optional(),
  }),

  updateProgress: Joi.object({
    progress: Joi.number().min(0).max(100).required(),
  }),

  addReview: Joi.object({
    rating: Joi.number().min(1).max(5).required(),
    review: Joi.string().optional().allow(""),
  }),

  blockEnrollment: Joi.object({
    blocked: Joi.boolean().required(),
    reason: Joi.string().allow("", null).optional(),
  }),
 
  replyReview: Joi.object({
    reply: Joi.string().min(1).max(2000).required(),
  }),

  createModule: Joi.object({
    title: Joi.string().required().min(3).max(200),
    description: Joi.string().allow("").optional(),
    order: Joi.number().optional(),
    isPublished: Joi.boolean().default(true),
  }),

	  createContent: Joi.object({
	    title: Joi.string().min(3).max(200).required(),
	
	    type: Joi.string()
	      .valid("text", "video", "link", "question", "quiz", "assignment")
	      .required(),
	
	    order: Joi.number().optional(),
	
	    description: Joi.string().allow("").optional(),
	
	    isPublished: Joi.boolean().default(true),
	    isFree: Joi.boolean().default(false),
	
	    // Allow lesson text for any content type (text, question, quiz, etc.).
	    // Keep it optional so partial content (like only questions) can still be saved.
	    textContent: Joi.string().allow("").optional(),
	
	    /* ================= VIDEO ================= */
    videoUrl: Joi.string().uri().when("type", {
      is: "video",
      then: Joi.required(),
      otherwise: Joi.forbidden(),
    }),
    videoProvider: Joi.string()
      .valid("youtube", "vimeo", "custom")
      .when("type", {
        is: "video",
        then: Joi.optional(),
        otherwise: Joi.forbidden(),
      }),
    videoDuration: Joi.number().min(0).optional(),

	    /* ================= LINK ================= */
    linkUrl: Joi.string().uri().when("type", {
      is: "link",
      then: Joi.required(),
      otherwise: Joi.forbidden(),
    }),
    linkDescription: Joi.string().allow("").optional(),

	    /* ================= QUESTIONS / QUIZ ================= */
	    // Relaxed validation so combined lessons (text + questions) and
	    // partially-filled questions don't hard-fail. The UI will control
	    // how questions are shown; backend just requires basic structure.
	    questions: Joi.array()
	      .items(
	        Joi.object({
	          question: Joi.string().min(1).required(),
	          options: Joi.array()
	            .items(
	              Joi.object({
	                text: Joi.string().required(),
	                isCorrect: Joi.boolean().optional(),
	              })
	            )
	            .min(2)
	            .optional(),
	          explanation: Joi.string().allow("").optional(),
	        })
	      )
	      .optional(),

    /* ================= ASSIGNMENT ================= */
    assignmentDescription: Joi.string().when("type", {
      is: "assignment",
      then: Joi.required(),
      otherwise: Joi.forbidden(),
    }),

    assignmentDeadline: Joi.date().allow(null).optional(),

    /* ================= ATTACHMENTS ================= */
    attachments: Joi.array()
      .items(
        Joi.object({
          name: Joi.string().required(),
          url: Joi.string().uri().required(),
          type: Joi.string().optional(),
        })
      )
      .optional(),
  }),
};
