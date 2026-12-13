import { CERTIFICATE_ID_REGEX } from "../constants/index.js";
import { createCertificate, findCertificate, normalizeCertificateId, toPublic } from "../services/certificate.service.js";

const notFound = (res) =>
  res.status(404).json({ success: false, message: "No certificate found with this number." });

export const verify = async (req, res, next) => {
  try {
    const id = normalizeCertificateId(req.query.id);
    if (!CERTIFICATE_ID_REGEX.test(id)) return notFound(res);

    const certificate = await findCertificate(id);
    if (!certificate) return notFound(res);

    res.json({ success: true, data: toPublic(certificate) });
  } catch (err) {
    next(err);
  }
};

export const create = async (req, res, next) => {
  try {
    // JSON, or multipart when a `photo` file is attached.
    const {
      certificateId,
      serialNo,
      name,
      guardianName,
      email,
      program,
      hours,
      grade,
      conduct,
      centre,
      enrollmentId,
      fromDate,
      toDate,
      issuedAt,
    } = req.body || {};

    const photo = req.file ? { data: req.file.buffer, contentType: req.file.mimetype } : undefined;

    const certificate = await createCertificate(
      {
        certificateId,
        serialNo,
        name,
        guardianName,
        email,
        program,
        hours,
        grade,
        conduct,
        centre,
        enrollmentId,
        fromDate,
        toDate,
        issuedAt,
      },
      photo
    );

    res.status(201).json({ success: true, data: toPublic(certificate) });
  } catch (err) {
    next(err);
  }
};

export default { verify, create };
