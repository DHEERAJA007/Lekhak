import { opt } from './opt.js';

const resident = 'I, {name}, am a resident of {village} village in {mandal} mandal.';

export default {
  common: {
    from: 'From: {name},',
    address: '{village} village, {mandal} mandal, {district} district.',
    to: 'To: The {office}.',
    date: 'Date: {letter_date}',
    salutation: 'Respected Sir/Madam,',
    closing: 'Thanking you,',
    signoff: 'Yours faithfully,',
    signature: '{name}',
  },
  types: {
    pension: {
      subject: 'Subject: Request to release my pending pension.',
      body: [
        resident,
        'My pension ID number is {reference_number}.',
        'I have not received my pension since {date}.',
        opt('My monthly pension amount is Rs. {amount}.'),
        opt('The problem in my own words: "{details}"'),
        'I kindly request you to look into this and release my pending pension at the earliest.',
      ],
    },
    ration: {
      subject: 'Subject: Request to correct my ration card.',
      body: [
        resident,
        'My ration card number is {reference_number}.',
        'There is a mistake in my ration card: "{details}"',
        'I kindly request you to correct my ration card at the earliest.',
      ],
    },
    electricity: {
      subject: 'Subject: Complaint about my electricity bill.',
      body: [
        resident,
        'My service connection number is {reference_number}.',
        opt('This complaint is about my bill for {date}.'),
        opt('The bill amount is Rs. {amount}.'),
        'The problem in my own words: "{details}"',
        'I kindly request you to check my bill and correct it.',
      ],
    },
    school: {
      to: 'To: The Headmaster, {office}.',
      subject: 'Subject: Request for a school certificate.',
      body: [
        resident,
        'This request is for the student {student_name}, who studied in your school.',
        opt('The admission number is {reference_number}.'),
        opt('{student_name} studied in your school until {date}.'),
        'The certificate needed, in my own words: "{details}"',
        'I kindly request you to issue the certificate at the earliest.',
      ],
    },
  },
};
