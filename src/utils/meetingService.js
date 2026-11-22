/**
 * Meeting Link Synchronization Service
 * 
 * Strategy:
 * 1. Default: Jitsi Meet room generated based on the doctor's unique ID (e.g. https://meet.jit.si/Panah-Doctor-doc-001).
 *    Guarantees that both Doctor and Patient join the exact SAME room out of the box with zero errors.
 * 2. Google Meet: Doctor can generate a Google Meet link via meet.google.com/new, register it,
 *    and it is immediately broadcast in real time to the patient via BroadcastChannel + LocalStorage.
 */

const SYNC_CHANNEL_NAME = 'panah_telemed_meeting_sync';

// Global BroadcastChannel instance
let broadcastChannel = null;
if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
  try {
    broadcastChannel = new BroadcastChannel(SYNC_CHANNEL_NAME);
  } catch (e) {
    // Ignore channel creation error
  }
}

/**
 * Generates standard Jitsi Meet URL based on the Doctor's ID
 * Both doctor and patient get this exact link by default.
 */
export function getDoctorJitsiRoomUrl(doctorId) {
  const safeId = (doctorId || 'doc-001').toLowerCase().replace(/[^a-z0-9_-]/g, '');
  return `https://meet.jit.si/Panah-Doctor-${safeId}`;
}

/**
 * Get active meeting link for an appointment
 * Priority:
 * 1. Doctor-registered Google Meet link (stored in localStorage)
 * 2. Default Jitsi link based on doctor's ID
 */
export function getAppointmentMeetingLink(appointment) {
  if (!appointment) return getDoctorJitsiRoomUrl('doc-001');

  try {
    const registeredGoogleMeet = localStorage.getItem(`panah_meet_link_${appointment.id}`);
    if (registeredGoogleMeet && registeredGoogleMeet.trim()) {
      return registeredGoogleMeet.trim();
    }
  } catch (e) {
    // Ignore storage errors
  }

  // Fallback to default Jitsi room based on doctor's ID
  return getDoctorJitsiRoomUrl(appointment.doctorId);
}

/**
 * Get comprehensive meeting information for rendering badges, buttons, and titles
 */
export function getAppointmentMeetingDetails(appointment) {
  if (!appointment) {
    const defaultUrl = getDoctorJitsiRoomUrl('doc-001');
    return {
      link: defaultUrl,
      provider: 'jitsi', // 'jitsi' | 'google-meet'
      isGoogleMeet: false,
      isRegisteredByDoctor: false,
      doctorId: 'doc-001',
      roomName: 'Panah-Doctor-doc-001',
      registeredAt: null,
    };
  }

  let registeredGoogleMeet = null;
  let metadata = null;

  try {
    registeredGoogleMeet = localStorage.getItem(`panah_meet_link_${appointment.id}`);
    const metaRaw = localStorage.getItem(`panah_meet_meta_${appointment.id}`);
    if (metaRaw) {
      metadata = JSON.parse(metaRaw);
    }
  } catch (e) {
    // Ignore
  }

  const hasGoogleMeet = Boolean(registeredGoogleMeet && registeredGoogleMeet.trim());
  const activeLink = hasGoogleMeet
    ? registeredGoogleMeet.trim()
    : getDoctorJitsiRoomUrl(appointment.doctorId);

  return {
    link: activeLink,
    provider: hasGoogleMeet ? 'google-meet' : 'jitsi',
    isGoogleMeet: hasGoogleMeet,
    isRegisteredByDoctor: hasGoogleMeet,
    doctorId: appointment.doctorId || 'doc-001',
    roomName: hasGoogleMeet
      ? activeLink.replace('https://meet.google.com/', '')
      : `Panah-Doctor-${(appointment.doctorId || 'doc-001').toLowerCase()}`,
    registeredAt: metadata?.registeredAt || null,
  };
}

/**
 * Register a Google Meet link (or custom link) by the Doctor and notify the Patient
 * @param {string} appointmentId
 * @param {string} link - The Google Meet link created by the doctor
 * @param {string} doctorId - Doctor identifier
 */
export function setAppointmentMeetingLink(appointmentId, link, doctorId = 'doc-001') {
  if (!appointmentId) return;

  try {
    let formattedLink = (link || '').trim();

    if (formattedLink) {
      // Ensure https:// prefix
      if (!formattedLink.startsWith('http://') && !formattedLink.startsWith('https://')) {
        if (/^[a-z]{3}-[a-z]{4}-[a-z]{3}$/i.test(formattedLink)) {
          formattedLink = `https://meet.google.com/${formattedLink.toLowerCase()}`;
        } else {
          formattedLink = `https://${formattedLink}`;
        }
      }

      localStorage.setItem(`panah_meet_link_${appointmentId}`, formattedLink);
      localStorage.setItem(
        `panah_meet_meta_${appointmentId}`,
        JSON.stringify({
          registeredAt: Date.now(),
          doctorId,
          link: formattedLink,
        })
      );
    } else {
      // Revert back to default Jitsi
      localStorage.removeItem(`panah_meet_link_${appointmentId}`);
      localStorage.removeItem(`panah_meet_meta_${appointmentId}`);
      formattedLink = getDoctorJitsiRoomUrl(doctorId);
    }

    // Dispatch locally in the current window
    window.dispatchEvent(
      new CustomEvent('panah_meeting_updated', {
        detail: { appointmentId, link: formattedLink, doctorId },
      })
    );

    // Broadcast across all other open tabs/windows (Doctor to Patient tab sync)
    if (broadcastChannel) {
      broadcastChannel.postMessage({
        type: 'MEETING_SYNC',
        appointmentId,
        link: formattedLink,
        doctorId,
        timestamp: Date.now(),
      });
    }

    return formattedLink;
  } catch (e) {
    return getDoctorJitsiRoomUrl(doctorId);
  }
}

const meetingSubscribers = new Set();
let isMeetingMultiplexerActive = false;

function setupMeetingMultiplexer() {
  if (isMeetingMultiplexerActive || typeof window === 'undefined') return;
  isMeetingMultiplexerActive = true;

  const notifyAll = (data) => {
    meetingSubscribers.forEach((cb) => {
      try {
        cb(data);
      } catch (err) {
        console.error('Meeting subscriber error:', err);
      }
    });
  };

  window.addEventListener('panah_meeting_updated', (event) => {
    notifyAll(event.detail || {});
  });

  window.addEventListener('storage', (event) => {
    if (event.key && event.key.startsWith('panah_meet_')) {
      notifyAll({ type: 'storage_change', key: event.key, newValue: event.newValue });
    }
  });

  if (broadcastChannel) {
    broadcastChannel.addEventListener('message', (event) => {
      if (event.data && event.data.type === 'MEETING_SYNC') {
        notifyAll(event.data);
      }
    });
  }
}

/**
 * Subscribe to real-time meeting updates (multiplexed through a single set of listeners)
 */
export function subscribeToMeetingUpdates(callback) {
  if (typeof window === 'undefined' || typeof callback !== 'function') return () => {};
  setupMeetingMultiplexer();
  meetingSubscribers.add(callback);

  return () => {
    meetingSubscribers.delete(callback);
  };
}
