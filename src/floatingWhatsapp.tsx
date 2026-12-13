import { FaWhatsapp } from "react-icons/fa6";
import { useContact } from "./lib/site";

/** The only floating widget on the site: a quiet WhatsApp shortcut. */
const FloatingWhatsapp = () => {
  const { whatsappWith } = useContact();
  return (
  <a
    href={whatsappWith("Hello AIxperts Labs, I would like to know more about your services")}
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Chat with us on WhatsApp"
    className="fixed bottom-5 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_8px_24px_rgba(5,8,22,0.25)] hover:scale-105 transition"
  >
    <FaWhatsapp className="h-6 w-6" aria-hidden="true" />
  </a>
  );
};

export default FloatingWhatsapp;
