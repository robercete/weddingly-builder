import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { useGuestLanguage } from './GuestLanguageContext';
import { BEIGE, PLUM } from './theme';

interface EnvelopeInvitationProps {
  guestName?: string;
  primaryColor?: string;
  secondaryColor?: string;
  gradientColor?: string;
  headingFont?: string;
  onOpen: () => void;
}

export function EnvelopeInvitation({
  guestName,
  primaryColor = PLUM,
  secondaryColor = BEIGE,
  gradientColor = primaryColor,
  headingFont = 'Playfair Display',
  onOpen,
}: EnvelopeInvitationProps) {
  const { copy } = useGuestLanguage();
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
      style={{
        backgroundColor: secondaryColor,
        backgroundImage: `linear-gradient(135deg, ${secondaryColor} 0%, #fffaf0 60%, ${gradientColor}20 100%)`,
      }}
    >
      {/* Background decorative elements */}
      <motion.div
        className="absolute inset-0 opacity-10"
        animate={{
          scale: [1, 1.1, 1],
          rotate: [0, 5, 0],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: 'linear',
        }}
      >
        <div
          className="absolute top-10 left-10 w-32 h-32 rounded-full"
          style={{ backgroundColor: primaryColor }}
        />
        <div
          className="absolute bottom-20 right-20 w-40 h-40 rounded-full"
          style={{ backgroundColor: secondaryColor }}
        />
      </motion.div>

      <div className="relative z-10 flex w-full max-w-lg flex-col items-center px-4">
        {/* Greeting Text */}
        {guestName && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mb-8 text-center"
          >
            <p
              className="text-2xl sm:text-3xl font-light"
              style={{
                fontFamily: headingFont,
                color: primaryColor,
              }}
            >
              {copy.dear} {guestName},
            </p>
          </motion.div>
        )}

        {/* Envelope */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          onHoverStart={() => setIsHovered(true)}
          onHoverEnd={() => setIsHovered(false)}
          className="relative w-full max-w-80 cursor-pointer sm:max-w-none sm:w-96"
          style={{ perspective: '1000px' }}
        >
          {/* Envelope body */}
          <div
            className="relative h-64 w-full rounded-lg shadow-2xl sm:h-72"
            style={{
              backgroundColor: primaryColor,
            }}
          >
            {/* Envelope flap */}
            <motion.div
              className="absolute inset-0 origin-top rounded-t-lg"
              style={{
                backgroundColor: primaryColor,
                clipPath: 'polygon(0 0, 50% 40%, 100% 0)',
              }}
              animate={{
                rotateX: isHovered ? -20 : 0,
              }}
              transition={{ duration: 0.3 }}
            />

            {/* Letter inside */}
            <div className="absolute inset-4 sm:inset-6 flex flex-col items-center justify-center bg-white rounded-md shadow-inner p-3 sm:p-4">
              <div
                className="flex w-full flex-col items-center rounded-md border-2 px-3 py-4 sm:px-5"
                style={{ borderColor: primaryColor }}
              >
                <img
                  src="/images/cris-roberto-rings.png"
                  alt={copy.coupleLogoAlt}
                  className="mb-2 w-full max-w-52 object-contain sm:max-w-56"
                />
                <h2
                  className="text-lg sm:text-xl leading-tight font-bold text-center"
                  style={{
                    fontFamily: headingFont,
                    color: primaryColor,
                  }}
                >
                  {copy.invitationHeading}
                </h2>
              </div>
            </div>

          </div>
        </motion.div>

        {/* Open Button */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onOpen}
          className="mt-12 px-8 py-3 rounded-full text-white font-medium shadow-lg hover:shadow-xl transition-shadow cursor-pointer"
          style={{
            backgroundColor: primaryColor,
            fontFamily: headingFont,
          }}
        >
          {copy.openInvitation}
        </motion.button>

        {/* Instruction Text */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.5 }}
          className="mt-4 text-sm text-center"
          style={{ color: primaryColor }}
        >
          {copy.openHint}
        </motion.p>
      </div>
    </div>
  );
}
