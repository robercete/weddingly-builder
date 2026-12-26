import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { useGuestLanguage } from './GuestLanguageContext';

interface EnvelopeInvitationProps {
  brideName?: string;
  groomName?: string;
  guestName?: string;
  primaryColor?: string;
  secondaryColor?: string;
  headingFont?: string;
  onOpen: () => void;
}

export function EnvelopeInvitation({
  brideName,
  groomName,
  guestName,
  primaryColor = '#e4b6c6',
  secondaryColor = '#d4a5a5',
  headingFont = 'Playfair Display',
  onOpen,
}: EnvelopeInvitationProps) {
  const { copy } = useGuestLanguage();
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-linear-to-br from-gray-50 via-white to-gray-100 overflow-hidden">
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
                color: secondaryColor,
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
              className="absolute inset-0 origin-top"
              style={{
                backgroundColor: secondaryColor,
                clipPath: 'polygon(0 0, 50% 40%, 100% 0)',
              }}
              animate={{
                rotateX: isHovered ? -20 : 0,
              }}
              transition={{ duration: 0.3 }}
            />

            {/* Letter inside */}
            <div className="absolute inset-4 sm:inset-6 flex flex-col items-center justify-center bg-white rounded-md shadow-inner p-3 sm:p-4">
              <img
                src="/images/floral-heart-wreath.svg"
                alt=""
                aria-hidden="true"
                className="w-20 h-20 sm:w-24 sm:h-24 object-contain mb-2"
              />
              <h2
                className="text-lg sm:text-xl leading-tight font-bold text-center mb-3"
                style={{
                  fontFamily: headingFont,
                  color: secondaryColor,
                }}
              >
                {copy.invitationHeading}
              </h2>
              <p
                className="text-base sm:text-xl font-semibold text-center"
                style={{
                  fontFamily: headingFont,
                  color: primaryColor,
                }}
              >
                {brideName} & {groomName}
              </p>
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
            backgroundColor: secondaryColor,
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
          className="mt-4 text-sm text-gray-500 text-center"
        >
          {copy.openHint}
        </motion.p>
      </div>
    </div>
  );
}
