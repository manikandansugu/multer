import express, { Response, Request, NextFunction } from "express";
import multer from "multer";
import cors from "cors";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const app = express();
const port = 3000;

app.use(express.json());
app.use(cors());

const uploadPath = path.join(__dirname, "uploads");

// Serve uploads folder as static
app.use("/src/uploads", express.static(uploadPath));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./src/uploads");
  },
  filename: (req: Request, file: Express.Multer.File, cb: any) => {
    const extension = path.extname(file.originalname);
    cb(null, `${uuidv4()}${extension}`);
  },
});

const filterFile = (
  req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const allowed = /jpeg|png|pg|svg|pdf/;
  const isAllow = allowed.test(file.mimetype);
  if (isAllow) {
    cb(null, true);
  } else {
    cb(new Error("jpeg|png|pg|svg. only accept "));
  }
};

const size = 1 * 1024 * 1024;

const upload = multer({
  storage,
  limits: { fileSize: size },
  fileFilter: filterFile,
});

app.post("/upload", upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).send("No file uploaded.");
  }
  res.json({ message: "File uploaded successfully", file: req.file });
});

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof multer.MulterError) {
    switch (err.code) {
      case "LIMIT_FILE_SIZE":
        return res
          .status(413)
          .json({ message: "File size exceeds the limit of 1MB." });
      default:
        return res.status(400).json({ message: err.message });
    }
  } else {
    return res.status(400).json({ message: err.message });
  }
});

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
