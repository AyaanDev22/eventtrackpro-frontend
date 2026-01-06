import React, { useRef } from 'react';
import { useLocation, Link } from 'react-router-dom';
import QRCode from 'react-qr-code';
import { CheckCircle2, Printer, Home, Calendar, MapPin } from 'lucide-react';
import { Event, Registration } from '../../types';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { v4 as uuidv4 } from 'uuid';

export default function Success() {
  const location = useLocation();
  const state = location.state as { registration: Registration; event: Event } | null;
  const passRef = useRef<HTMLDivElement>(null);

  if (!state?.registration || !state?.event) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-4">Registration Session Expired</h1>
        <Link to="/" className="text-indigo-600 hover:underline">Return to Home</Link>
      </div>
    );
  }

  const { registration, event } = state;

  const qrValue = registration.qrCodeData || registration.registrationId || uuidv4();

  const handleDownloadPDF = async () => {
  if (!passRef.current) return;

  // Capture the pass div as a canvas
  const canvas = await html2canvas(passRef.current, { scale: 3 });
  const imgData = canvas.toDataURL('image/png');

  // Create PDF with A6 size
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth() - 10; // 5mm margin each side
  const pageHeight = pdf.internal.pageSize.getHeight() - 10;

  const imgProps = pdf.getImageProperties(imgData);
  let pdfWidth = pageWidth;
  let pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

  // If height is larger than page, scale down
  if (pdfHeight > pageHeight) {
    pdfHeight = pageHeight;
    pdfWidth = (imgProps.width * pdfHeight) / imgProps.height;
  }

  pdf.addImage(imgData, 'PNG', (pdf.internal.pageSize.getWidth() - pdfWidth) / 2, 5, pdfWidth, pdfHeight);
  pdf.save(`${registration.name.replace(/\s+/g, '_')}_Event_Pass.pdf`);
};

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full mb-6">
          <CheckCircle2 size={40} />
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-2">Registration Confirmed!</h1>
        <p className="text-slate-600 max-w-lg mx-auto">
          We've sent your digital pass to <span className="font-semibold text-slate-900">{registration.email}</span>.
          Please save the QR code below for event entry.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Event Pass */}
        <div ref={passRef} className="bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-100 flex flex-col">
          <div className="bg-indigo-600 p-6 text-white text-center">
            <span className="text-indigo-200 text-xs font-bold tracking-widest uppercase mb-2 block">Official Event Pass</span>
            <h2 className="text-2xl font-bold">{event.title}</h2>
          </div>
          <div className="p-8 flex flex-col items-center">
            <div className="p-4 bg-white border-2 border-slate-100 rounded-2xl mb-6 shadow-inner">
              <QRCode value={qrValue} size={180} />
            </div>
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-slate-900 mb-1">{registration.name}</h3>
              <p className="text-slate-500 font-medium">Registration ID: {registration.registrationId || 'N/A'}</p>
              <p className={`text-sm font-semibold mt-1 ${registration.attendanceStatus === 'PRESENT' ? 'text-emerald-600' : 'text-yellow-600'}`}>
                Attendance: {registration.attendanceStatus}
              </p>
            </div>

            <div className="w-full space-y-4 pt-6 border-t border-dashed border-slate-200">
              <div className="flex items-center gap-3 text-slate-600">
                <Calendar size={18} className="text-indigo-600" />
                <span className="text-sm">{new Date(event.date).toLocaleDateString()} at {event.time}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-600">
                <MapPin size={18} className="text-indigo-600" />
                <span className="text-sm line-clamp-1">{event.venue}</span>
              </div>
            </div>
          </div>
          <div className="bg-slate-50 p-4 border-t text-center">
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Present this QR code at the entrance for verification</p>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
            <h3 className="text-xl font-bold mb-4">What's Next?</h3>
            <ul className="space-y-4">
              <li className="flex gap-3">
                <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">1</div>
                <p className="text-slate-600 text-sm">Download your pass or take a screenshot of the QR code.</p>
              </li>
              <li className="flex gap-3">
                <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">2</div>
                <p className="text-slate-600 text-sm">Arrive at least 15 minutes before the event starts.</p>
              </li>
              <li className="flex gap-3">
                <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">3</div>
                <p className="text-slate-600 text-sm">Keep your QR code ready at the registration desk.</p>
              </li>
            </ul>
          </div>
          <button
            onClick={handleDownloadPDF}
            className="flex items-center justify-center gap-2 w-full py-4 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all"
          >
            <Printer size={20} /> Download PDF
          </button>
          <Link
            to="/"
            className="flex items-center justify-center gap-2 w-full py-4 bg-white text-slate-900 border-2 border-slate-100 rounded-xl font-bold hover:bg-slate-50 transition-all"
          >
            <Home size={20} /> Back to Homepage
          </Link>
        </div>
      </div>
    </div>
  );
}
