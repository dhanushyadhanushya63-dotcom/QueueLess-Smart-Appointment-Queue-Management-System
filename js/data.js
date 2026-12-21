/**
 * QueueLess – Seed Data Module
 * Provides realistic demo data for Customers, Service Providers, Admins,
 * Service Centres, Services, Time Slots, Appointments/Tokens, and Notifications.
 */

window.QLSeed = (function () {
  function getTodayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getOffsetISO(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function createInitialState() {
    const today = getTodayISO();
    const yesterday = getOffsetISO(-1);

    return {
      version: 2,
      users: [
        {
          id: 'u-cust-1',
          name: 'Dhanushya Muthumani',
          email: 'customer@queueless.app',
          password: 'password123',
          phone: '+91 98401 22310',
          role: 'CUSTOMER',
          status: 'ACTIVE',
          createdAt: '2026-10-12'
        },
        {
          id: 'u-cust-2',
          name: 'Priya Dharshini',
          email: 'priya@example.com',
          password: 'password123',
          phone: '+91 97890 44120',
          role: 'CUSTOMER',
          status: 'ACTIVE',
          createdAt: '2026-10-18'
        },
        {
          id: 'u-cust-3',
          name: 'Aravind Kumar',
          email: 'aravind@example.com',
          password: 'password123',
          phone: '+91 99402 88321',
          role: 'CUSTOMER',
          status: 'ACTIVE',
          createdAt: '2026-11-02'
        },
        {
          id: 'u-cust-4',
          name: 'Meena Sundaram',
          email: 'meena@example.com',
          password: 'password123',
          phone: '+91 94441 19002',
          role: 'CUSTOMER',
          status: 'ACTIVE',
          createdAt: '2026-11-14'
        },
        {
          id: 'u-prov-1',
          name: 'Dr. Ramesh Babu',
          email: 'provider@queueless.app',
          password: 'password123',
          phone: '+91 98400 77812',
          role: 'PROVIDER',
          centreId: 'c-1',
          status: 'ACTIVE',
          createdAt: '2026-09-25'
        },
        {
          id: 'u-prov-2',
          name: 'Suresh Nair',
          email: 'suresh.bank@queueless.app',
          password: 'password123',
          phone: '+91 98412 66401',
          role: 'PROVIDER',
          centreId: 'c-2',
          status: 'ACTIVE',
          createdAt: '2026-10-03'
        },
        {
          id: 'u-prov-3',
          name: 'Kavitha Selvam',
          email: 'kavitha.civic@queueless.app',
          password: 'password123',
          phone: '+91 94455 31209',
          role: 'PROVIDER',
          centreId: 'c-3',
          status: 'ACTIVE',
          createdAt: '2026-10-15'
        },
        {
          id: 'u-prov-4',
          name: 'Vikram Dev',
          email: 'vikram@techhub.in',
          password: 'password123',
          phone: '+91 99621 55418',
          role: 'PROVIDER',
          centreId: 'c-5',
          status: 'ACTIVE',
          createdAt: '2026-12-18'
        },
        {
          id: 'u-admin-1',
          name: 'Anitha Krishnan',
          email: 'admin@queueless.app',
          password: 'password123',
          phone: '+91 98400 00100',
          role: 'ADMIN',
          status: 'ACTIVE',
          createdAt: '2026-09-01'
        }
      ],

      centres: [
        {
          id: 'c-1',
          name: 'CityCare Multispecialty Clinic',
          category: 'Healthcare',
          address: '42 Anna Salai, Teynampet, Chennai',
          openHours: '08:30 AM – 08:00 PM',
          rating: 4.8,
          tokenPrefix: 'A',
          providerId: 'u-prov-1',
          status: 'APPROVED',
          queuePaused: false,
          avgServiceMins: 8
        },
        {
          id: 'c-2',
          name: 'Metro National Bank – Main Branch',
          category: 'Banking',
          address: '15 Mount Road, Guindy, Chennai',
          openHours: '09:30 AM – 04:30 PM',
          rating: 4.5,
          tokenPrefix: 'B',
          providerId: 'u-prov-2',
          status: 'APPROVED',
          queuePaused: false,
          avgServiceMins: 10
        },
        {
          id: 'c-3',
          name: 'Civic Seva Kendra – Zone 4',
          category: 'Government',
          address: '88 Velachery Main Rd, Chennai',
          openHours: '09:00 AM – 05:30 PM',
          rating: 4.6,
          tokenPrefix: 'G',
          providerId: 'u-prov-3',
          status: 'APPROVED',
          queuePaused: false,
          avgServiceMins: 12
        },
        {
          id: 'c-4',
          name: 'Aura Grooming & Wellness Studio',
          category: 'Salon & Care',
          address: '12 2nd Avenue, Besant Nagar, Chennai',
          openHours: '10:00 AM – 09:00 PM',
          rating: 4.9,
          tokenPrefix: 'S',
          providerId: 'u-prov-2',
          status: 'APPROVED',
          queuePaused: false,
          avgServiceMins: 15
        },
        {
          id: 'c-5',
          name: 'TechCare Authorized Service Hub',
          category: 'Electronics',
          address: '104 OMR IT Expressway, Perungudi',
          openHours: '10:00 AM – 07:00 PM',
          rating: 4.4,
          tokenPrefix: 'T',
          providerId: 'u-prov-4',
          status: 'PENDING',
          queuePaused: false,
          avgServiceMins: 15
        },
        {
          id: 'c-6',
          name: 'GreenLeaf Diagnostics Lab',
          category: 'Healthcare',
          address: '29 Cathedral Rd, Gopalapuram',
          openHours: '07:00 AM – 06:00 PM',
          rating: 4.7,
          tokenPrefix: 'D',
          providerId: 'u-prov-1',
          status: 'PENDING',
          queuePaused: false,
          avgServiceMins: 7
        }
      ],

      services: [
        {
          id: 's-1',
          centreId: 'c-1',
          name: 'General Physician Consultation',
          description: 'Routine checkup, fever, blood pressure & prescription review.',
          durationMins: 10,
          fee: '₹300',
          counter: 'Counter 1',
          capacityPerSlot: 4,
          active: true
        },
        {
          id: 's-2',
          centreId: 'c-1',
          name: 'Health Lab & Blood Test',
          description: 'Fasting sugar, lipid profile, CBC and rapid diagnostics.',
          durationMins: 8,
          fee: '₹450',
          counter: 'Counter 2',
          capacityPerSlot: 5,
          active: true
        },
        {
          id: 's-3',
          centreId: 'c-2',
          name: 'KYC & Account Services',
          description: 'Address updates, new account opening & passbook issuance.',
          durationMins: 12,
          fee: 'Free',
          counter: 'Desk 3',
          capacityPerSlot: 4,
          active: true
        },
        {
          id: 's-4',
          centreId: 'c-2',
          name: 'Loan & Advisory Desk',
          description: 'Education, home & personal loan document verification.',
          durationMins: 20,
          fee: 'Free',
          counter: 'Desk 1',
          capacityPerSlot: 2,
          active: true
        },
        {
          id: 's-5',
          centreId: 'c-3',
          name: 'Certificate & ID Verification',
          description: 'Income, community certificate & digital ID corrections.',
          durationMins: 12,
          fee: '₹60',
          counter: 'Window 4',
          capacityPerSlot: 5,
          active: true
        },
        {
          id: 's-6',
          centreId: 'c-4',
          name: 'Precision Haircut & Styling',
          description: 'Personalized styling session with senior stylist.',
          durationMins: 25,
          fee: '₹400',
          counter: 'Chair 2',
          capacityPerSlot: 3,
          active: true
        },
        {
          id: 's-7',
          centreId: 'c-5',
          name: 'Device Warranty Diagnostics',
          description: 'Smartphone & laptop battery, screen and board inspection.',
          durationMins: 15,
          fee: 'Free',
          counter: 'Bay 1',
          capacityPerSlot: 3,
          active: true
        }
      ],

      defaultSlots: [
        '09:00 AM',
        '09:30 AM',
        '10:00 AM',
        '10:30 AM',
        '11:00 AM',
        '11:30 AM',
        '12:00 PM',
        '02:00 PM',
        '02:30 PM',
        '03:00 PM',
        '03:30 PM',
        '04:00 PM'
      ],

      tokenCounters: {
        'c-1': 18,
        'c-2': 11,
        'c-3': 7,
        'c-4': 5,
        'c-5': 0,
        'c-6': 0
      },

      appointments: [
        {
          id: 'apt-101',
          token: 'A-012',
          tokenSeq: 12,
          centreId: 'c-1',
          serviceId: 's-1',
          customerId: 'u-cust-3',
          customerName: 'Aravind Kumar',
          date: today,
          slot: '10:00 AM',
          status: 'COMPLETED',
          notes: 'Follow-up consultation',
          createdAt: `${today}T09:10:00`
        },
        {
          id: 'apt-102',
          token: 'A-013',
          tokenSeq: 13,
          centreId: 'c-1',
          serviceId: 's-2',
          customerId: 'u-cust-4',
          customerName: 'Meena Sundaram',
          date: today,
          slot: '10:00 AM',
          status: 'COMPLETED',
          notes: 'Routine blood panel',
          createdAt: `${today}T09:18:00`
        },
        {
          id: 'apt-103',
          token: 'A-014',
          tokenSeq: 14,
          centreId: 'c-1',
          serviceId: 's-1',
          customerId: 'u-cust-2',
          customerName: 'Priya Dharshini',
          date: today,
          slot: '10:30 AM',
          status: 'SERVING',
          notes: 'Annual checkup',
          createdAt: `${today}T09:24:00`
        },
        {
          id: 'apt-104',
          token: 'A-015',
          tokenSeq: 15,
          centreId: 'c-1',
          serviceId: 's-1',
          customerId: 'u-cust-3',
          customerName: 'Senthil Nathan',
          date: today,
          slot: '10:30 AM',
          status: 'WAITING',
          notes: 'Cold & headache',
          createdAt: `${today}T09:32:00`
        },
        {
          id: 'apt-105',
          token: 'A-016',
          tokenSeq: 16,
          centreId: 'c-1',
          serviceId: 's-2',
          customerId: 'u-cust-4',
          customerName: 'Divya Bharathi',
          date: today,
          slot: '11:00 AM',
          status: 'WAITING',
          notes: 'Thyroid test',
          createdAt: `${today}T09:40:00`
        },
        {
          id: 'apt-106',
          token: 'A-017',
          tokenSeq: 17,
          centreId: 'c-1',
          serviceId: 's-1',
          customerId: 'u-cust-2',
          customerName: 'Vignesh M',
          date: today,
          slot: '11:00 AM',
          status: 'WAITING',
          notes: 'BP monitoring',
          createdAt: `${today}T09:48:00`
        },
        {
          id: 'apt-107',
          token: 'A-018',
          tokenSeq: 18,
          centreId: 'c-1',
          serviceId: 's-1',
          customerId: 'u-cust-1',
          customerName: 'Dhanushya Muthumani',
          date: today,
          slot: '11:00 AM',
          status: 'WAITING',
          notes: 'General consultation',
          createdAt: `${today}T09:55:00`
        },
        {
          id: 'apt-201',
          token: 'B-009',
          tokenSeq: 9,
          centreId: 'c-2',
          serviceId: 's-3',
          customerId: 'u-cust-2',
          customerName: 'Priya Dharshini',
          date: today,
          slot: '10:30 AM',
          status: 'SERVING',
          notes: 'KYC renewal',
          createdAt: `${today}T09:30:00`
        },
        {
          id: 'apt-202',
          token: 'B-010',
          tokenSeq: 10,
          centreId: 'c-2',
          serviceId: 's-3',
          customerId: 'u-cust-3',
          customerName: 'Aravind Kumar',
          date: today,
          slot: '11:00 AM',
          status: 'WAITING',
          notes: 'Passbook update',
          createdAt: `${today}T09:52:00`
        },
        {
          id: 'apt-203',
          token: 'B-011',
          tokenSeq: 11,
          centreId: 'c-2',
          serviceId: 's-4',
          customerId: 'u-cust-4',
          customerName: 'Meena Sundaram',
          date: today,
          slot: '11:30 AM',
          status: 'WAITING',
          notes: 'Education loan query',
          createdAt: `${today}T10:05:00`
        },
        {
          id: 'apt-301',
          token: 'G-006',
          tokenSeq: 6,
          centreId: 'c-3',
          serviceId: 's-5',
          customerId: 'u-cust-3',
          customerName: 'Aravind Kumar',
          date: today,
          slot: '10:00 AM',
          status: 'SERVING',
          notes: 'Address verification',
          createdAt: `${today}T09:05:00`
        },
        {
          id: 'apt-302',
          token: 'G-007',
          tokenSeq: 7,
          centreId: 'c-3',
          serviceId: 's-5',
          customerId: 'u-cust-4',
          customerName: 'Meena Sundaram',
          date: today,
          slot: '11:00 AM',
          status: 'WAITING',
          notes: 'Income certificate',
          createdAt: `${today}T09:42:00`
        },
        {
          id: 'apt-099',
          token: 'B-004',
          tokenSeq: 4,
          centreId: 'c-2',
          serviceId: 's-3',
          customerId: 'u-cust-1',
          customerName: 'Dhanushya Muthumani',
          date: yesterday,
          slot: '02:30 PM',
          status: 'COMPLETED',
          notes: 'Mobile number linkage',
          createdAt: `${yesterday}T13:15:00`
        },
        {
          id: 'apt-098',
          token: 'G-002',
          tokenSeq: 2,
          centreId: 'c-3',
          serviceId: 's-5',
          customerId: 'u-cust-1',
          customerName: 'Dhanushya Muthumani',
          date: getOffsetISO(-3),
          slot: '11:00 AM',
          status: 'CANCELLED',
          notes: 'Rescheduled by customer',
          createdAt: `${getOffsetISO(-3)}T08:40:00`
        }
      ],

      notifications: [
        {
          id: 'n-1',
          userId: 'u-cust-1',
          title: 'Token A-018 Confirmed',
          message: 'Your appointment at CityCare Multispecialty Clinic is confirmed for 11:00 AM today.',
          type: 'info',
          read: false,
          timestamp: `${today}T09:55:00`
        },
        {
          id: 'n-2',
          userId: 'u-cust-1',
          title: 'Queue Moving Fast',
          message: 'Token A-014 is now serving. Only 3 tokens ahead of you — est. wait ~24 mins.',
          type: 'success',
          read: false,
          timestamp: `${today}T10:18:00`
        },
        {
          id: 'n-3',
          userId: 'u-prov-1',
          title: '4 Customers Waiting',
          message: 'General Physician & Lab queue has 4 waiting tokens at CityCare Clinic.',
          type: 'info',
          read: false,
          timestamp: `${today}T10:15:00`
        },
        {
          id: 'n-4',
          userId: 'u-admin-1',
          title: '2 Pending Centre Approvals',
          message: 'TechCare Authorized Service Hub & GreenLeaf Diagnostics Lab await your review.',
          type: 'warning',
          read: false,
          timestamp: `${today}T09:00:00`
        }
      ],

      weeklyStats: [
        { day: 'Mon', total: 42, completed: 38, avgWait: 14 },
        { day: 'Tue', total: 56, completed: 51, avgWait: 16 },
        { day: 'Wed', total: 49, completed: 45, avgWait: 12 },
        { day: 'Thu', total: 63, completed: 58, avgWait: 15 },
        { day: 'Fri', total: 71, completed: 65, avgWait: 18 },
        { day: 'Sat', total: 54, completed: 49, avgWait: 13 },
        { day: 'Today', total: 12, completed: 2, avgWait: 11 }
      ]
    };
  }

  return {
    getTodayISO,
    getOffsetISO,
    createInitialState
  };
})();
