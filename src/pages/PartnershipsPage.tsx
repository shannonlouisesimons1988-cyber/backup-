import { useState } from 'react';
import { Building2, MapPin, User, CheckCircle2, XCircle, Shield, Users, BookOpen, Heart, ArrowRight, Send, Phone, Check } from 'lucide-react';
import { BackButton } from '../components/BackButton';
import { ClinicOnCallEnquiryForm } from '../components/forms/ClinicOnCallEnquiryForm';

interface PartnershipsPageProps {
  onNavigate: (page: string) => void;
}

export function PartnershipsPage({ onNavigate }: PartnershipsPageProps) {
  const [showOnCallEnquiryForm, setShowOnCallEnquiryForm] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-b from-sand-50 via-white to-eucalyptus-50/20 relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.03]">
        <div className="absolute top-20 left-10 w-72 h-72 bg-eucalyptus-400 rounded-full blur-3xl"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-sand-300 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-1/2 w-80 h-80 bg-teal-300 rounded-full blur-3xl"></div>
      </div>

      <div className="relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <BackButton onNavigate={onNavigate} />

          {/* Hero Section */}
          <div className="text-center mb-20">
            <div className="inline-flex items-center justify-center mb-8">
              <Users className="w-12 h-12 text-eucalyptus-600" strokeWidth={1.5} />
            </div>
            <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-light text-forest-900 mb-6 leading-tight tracking-tight">
              Why Organisations Partner With MindAtlas
            </h1>
            <div className="text-xl md:text-2xl text-eucalyptus-700 font-medium mb-8">
              Nurse‑Led, Evidence‑Based Support
            </div>
            <div className="h-px w-24 bg-gradient-to-r from-transparent via-eucalyptus-300 to-transparent mx-auto mb-10"></div>
            <div className="max-w-4xl mx-auto">
              <p className="text-lg md:text-xl text-mist-700 leading-relaxed">
                Our approach is built by registered nurses with training in trauma‑informed care, psychedelic integration, somatic regulation, harm reduction, and nervous‑system education. This gives your clients a safe, grounded, clinically aligned support system before and after their psychedelic experiences.
              </p>
            </div>
          </div>

          {/* Audience Segments - 3 Cards */}
          <section className="mb-24">
            <div className="grid md:grid-cols-3 gap-8">
              {/* Card 1: For Clinics */}
              <div className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-sand-200/50 hover:shadow-md transition-shadow duration-200">
                <div className="bg-eucalyptus-100 w-14 h-14 rounded-full flex items-center justify-center mb-6">
                  <Building2 className="text-eucalyptus-700" size={28} strokeWidth={1.5} />
                </div>
                <h3 className="font-serif text-2xl font-medium text-forest-900 mb-4">
                  For Clinics
                </h3>
                <p className="text-eucalyptus-700 font-semibold text-lg mb-6">
                  Enhance outcomes. Reduce risk. Strengthen continuity of care.
                </p>
                <p className="text-mist-700 leading-relaxed mb-6">
                  Clinics partner with MindAtlas to ensure clients arrive prepared, regulated, informed, emotionally safe, and aligned with their therapeutic goals. And leave with structured integration, meaning‑making, behavioural follow‑through, and ongoing support between sessions.
                </p>
                <div className="pt-4 border-t border-sand-200">
                  <p className="text-sm text-mist-600 italic">
                    Note: We complement your clinical work — we don't replace it.
                  </p>
                </div>
              </div>

              {/* Card 2: For Retreat Centres */}
              <div className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-sand-200/50 hover:shadow-md transition-shadow duration-200">
                <div className="bg-teal-100 w-14 h-14 rounded-full flex items-center justify-center mb-6">
                  <MapPin className="text-teal-700" size={28} strokeWidth={1.5} />
                </div>
                <h3 className="font-serif text-2xl font-medium text-forest-900 mb-4">
                  For Retreat Centres
                </h3>
                <p className="text-teal-700 font-semibold text-lg mb-6">
                  Extend your care beyond the retreat.
                </p>
                <p className="text-mist-700 leading-relaxed mb-6">
                  Retreats choose MindAtlas because we provide pre‑retreat preparation, post‑retreat integration, somatic grounding tools, emotional safety planning, community support, and continuity once clients return home. This reduces post‑retreat overwhelm and helps participants integrate insights into daily life.
                </p>
                <div className="pt-4 border-t border-sand-200">
                  <p className="text-sm text-mist-600 italic">
                    Note: We become your aftercare partner, ensuring your retreat's impact continues long after the experience ends.
                  </p>
                </div>
              </div>

              {/* Card 3: For Individuals */}
              <div className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-sand-200/50 hover:shadow-md transition-shadow duration-200">
                <div className="bg-amber-100 w-14 h-14 rounded-full flex items-center justify-center mb-6">
                  <User className="text-amber-700" size={28} strokeWidth={1.5} />
                </div>
                <h3 className="font-serif text-2xl font-medium text-forest-900 mb-4">
                  For Individuals
                </h3>
                <p className="text-amber-700 font-semibold text-lg mb-6">
                  A safe, structured space to prepare, integrate, and grow.
                </p>
                <p className="text-mist-700 leading-relaxed mb-6">
                  Individuals come to MindAtlas for preparation coaching, integration coaching, somatic tools, grounding practices, reflective prompts, peer circles, and ongoing support.
                </p>
                <div className="pt-4 border-t border-sand-200">
                  <p className="text-sm text-mist-600 italic">
                    Note: We help people turn psychedelic experiences into meaningful, sustainable change.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Services List */}
          <section className="mb-24">
            <div className="text-center mb-12">
              <h2 className="font-serif text-3xl md:text-5xl font-light text-forest-900 mb-6">
                What MindAtlas Provides
              </h2>
              <div className="h-px w-16 bg-gradient-to-r from-transparent via-eucalyptus-300 to-transparent mx-auto"></div>
            </div>

            <div className="bg-gradient-to-br from-eucalyptus-50/80 to-sand-50/80 rounded-3xl p-10 md:p-14 shadow-sm border border-eucalyptus-200/50">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-semibold text-forest-900 mb-3 flex items-center gap-3">
                      <BookOpen className="text-eucalyptus-600" size={24} strokeWidth={1.5} />
                      Preparation Coaching
                    </h3>
                    <p className="text-mist-700 leading-relaxed">
                      Intention setting, values clarification, emotional safety planning, harm‑reduction principles, nervous‑system education.
                    </p>
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold text-forest-900 mb-3 flex items-center gap-3">
                      <Heart className="text-eucalyptus-600" size={24} strokeWidth={1.5} />
                      Integration Coaching
                    </h3>
                    <p className="text-mist-700 leading-relaxed">
                      Meaning‑making, somatic grounding, behavioural integration, reflective practices, ongoing support.
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-semibold text-forest-900 mb-3 flex items-center gap-3">
                      <Users className="text-eucalyptus-600" size={24} strokeWidth={1.5} />
                      Peer Circles & Community
                    </h3>
                    <p className="text-mist-700 leading-relaxed">
                      Optional, facilitated circles offering connection, normalisation, belonging, shared meaning.
                    </p>
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold text-forest-900 mb-3 flex items-center gap-3">
                      <BookOpen className="text-eucalyptus-600" size={24} strokeWidth={1.5} />
                      Digital Tools & Resources
                    </h3>
                    <p className="text-mist-700 leading-relaxed">
                      Clients receive access to grounding practices, integration templates, somatic exercises, psychoeducation, reflective prompts.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Scope of Practice - Comparison */}
          <section className="mb-24">
            <div className="text-center mb-12">
              <h2 className="font-serif text-3xl md:text-5xl font-light text-forest-900 mb-6">
                Our Scope of Practice
              </h2>
              <div className="h-px w-16 bg-gradient-to-r from-transparent via-eucalyptus-300 to-transparent mx-auto"></div>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Does Not */}
              <div className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border-2 border-red-200">
                <h3 className="font-serif text-2xl font-medium text-red-800 mb-8 flex items-center gap-3">
                  <XCircle className="text-red-600" size={28} strokeWidth={2} />
                  MindAtlas Does NOT
                </h3>
                <ul className="space-y-4">
                  {[
                    'Diagnose',
                    'Treat mental illness',
                    'Provide therapy',
                    'Prescribe medication',
                    'Facilitate access to substances',
                    'Offer crisis intervention'
                  ].map((item, index) => (
                    <li key={index} className="flex items-center gap-3 text-mist-700">
                      <XCircle className="text-red-500 flex-shrink-0" size={20} strokeWidth={2} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Does */}
              <div className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border-2 border-emerald-200">
                <h3 className="font-serif text-2xl font-medium text-emerald-800 mb-8 flex items-center gap-3">
                  <CheckCircle2 className="text-emerald-600" size={28} strokeWidth={2} />
                  MindAtlas DOES
                </h3>
                <ul className="space-y-4">
                  {[
                    'Provide preparation & integration coaching',
                    'Support emotional regulation',
                    'Offer somatic tools',
                    'Reinforce your clinical or retreat framework',
                    'Escalate concerns appropriately'
                  ].map((item, index) => (
                    <li key={index} className="flex items-center gap-3 text-mist-700">
                      <CheckCircle2 className="text-emerald-600 flex-shrink-0" size={20} strokeWidth={2} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Governance & Safety */}
          <section className="mb-24">
            <div className="bg-slate-50 rounded-3xl p-10 md:p-14 shadow-sm border border-slate-200">
              <div className="flex items-center gap-4 mb-8">
                <div className="bg-slate-200 w-16 h-16 rounded-full flex items-center justify-center">
                  <Shield className="text-slate-700" size={32} strokeWidth={1.5} />
                </div>
                <h2 className="font-serif text-3xl md:text-4xl font-medium text-forest-900">
                  Governance & Safety
                </h2>
              </div>

              <div className="space-y-8">
                <div>
                  <h3 className="text-xl font-semibold text-forest-900 mb-4">Risk Management</h3>
                  <p className="text-mist-700 leading-relaxed mb-4">
                    Our nurses are trained to identify emotional dysregulation, dissociation, integration overwhelm, and safety concerns.
                  </p>
                  <p className="text-mist-700 leading-relaxed mb-3">When risk is identified, we:</p>
                  <ul className="space-y-2 ml-6">
                    <li className="text-mist-700 flex items-start gap-2">
                      <span className="text-eucalyptus-500 mt-1">•</span>
                      <span>Ground the client</span>
                    </li>
                    <li className="text-mist-700 flex items-start gap-2">
                      <span className="text-eucalyptus-500 mt-1">•</span>
                      <span>Provide stabilisation tools</span>
                    </li>
                    <li className="text-mist-700 flex items-start gap-2">
                      <span className="text-eucalyptus-500 mt-1">•</span>
                      <span>Encourage connection with their treating team or retreat support</span>
                    </li>
                    <li className="text-mist-700 flex items-start gap-2">
                      <span className="text-eucalyptus-500 mt-1">•</span>
                      <span>Escalate according to your preferred pathway</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-8 border-t border-slate-300">
                  <h3 className="text-xl font-semibold text-forest-900 mb-4">Consent & Privacy</h3>
                  <p className="text-mist-700 leading-relaxed">
                    All clients complete informed consent, privacy agreement, scope of practice acknowledgement, and crisis boundaries. Data is stored securely and handled according to Australian privacy standards.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* How We Work - Step Process */}
          <section className="mb-16">
            <div className="text-center mb-12">
              <h2 className="font-serif text-3xl md:text-5xl font-light text-forest-900 mb-6">
                How We Work With Clinics & Retreats
              </h2>
              <div className="h-px w-16 bg-gradient-to-r from-transparent via-eucalyptus-300 to-transparent mx-auto"></div>
            </div>

            <div className="max-w-4xl mx-auto">
              <div className="relative">
                {/* Vertical Line */}
                <div className="absolute left-8 top-12 bottom-12 w-0.5 bg-eucalyptus-200 hidden md:block"></div>

                <div className="space-y-8">
                  {/* Step 1 */}
                  <div className="relative">
                    <div className="flex gap-6 items-start">
                      <div className="flex-shrink-0 bg-eucalyptus-600 text-white w-16 h-16 rounded-full flex items-center justify-center font-semibold text-xl relative z-10">
                        1
                      </div>
                      <div className="flex-1 bg-white rounded-2xl p-8 shadow-sm border border-sand-200/50">
                        <h3 className="text-xl font-semibold text-forest-900 mb-3">
                          You Refer a Client or Participant
                        </h3>
                        <p className="text-mist-700 leading-relaxed mb-4">
                          Referral options: secure referral form, email introduction, or client self‑referral with your approval.
                        </p>
                        <button
                          onClick={() => onNavigate('partner-referral')}
                          className="inline-flex items-center gap-2 bg-eucalyptus-600 text-white px-6 py-3 rounded-full font-semibold hover:bg-eucalyptus-700 transition-colors duration-200"
                        >
                          <Send size={18} />
                          Submit a Referral
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className="relative">
                    <div className="flex gap-6 items-start">
                      <div className="flex-shrink-0 bg-eucalyptus-600 text-white w-16 h-16 rounded-full flex items-center justify-center font-semibold text-xl relative z-10">
                        2
                      </div>
                      <div className="flex-1 bg-white rounded-2xl p-8 shadow-sm border border-sand-200/50">
                        <h3 className="text-xl font-semibold text-forest-900 mb-3">
                          We Onboard Them Safely
                        </h3>
                        <p className="text-mist-700 leading-relaxed">
                          We complete: consent, safety screening, orientation, and expectations setting.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Step 3 */}
                  <div className="relative">
                    <div className="flex gap-6 items-start">
                      <div className="flex-shrink-0 bg-eucalyptus-600 text-white w-16 h-16 rounded-full flex items-center justify-center font-semibold text-xl relative z-10">
                        3
                      </div>
                      <div className="flex-1 bg-white rounded-2xl p-8 shadow-sm border border-sand-200/50">
                        <h3 className="text-xl font-semibold text-forest-900 mb-3">
                          We Support Their Journey
                        </h3>
                        <p className="text-mist-700 leading-relaxed">
                          Clients receive: preparation sessions, integration sessions, somatic tools, digital resources, optional peer circles, and optional one-on-one sessions.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Step 4 */}
                  <div className="relative">
                    <div className="flex gap-6 items-start">
                      <div className="flex-shrink-0 bg-eucalyptus-600 text-white w-16 h-16 rounded-full flex items-center justify-center font-semibold text-xl relative z-10">
                        4
                      </div>
                      <div className="flex-1 bg-white rounded-2xl p-8 shadow-sm border border-sand-200/50">
                        <h3 className="text-xl font-semibold text-forest-900 mb-3">
                          You Receive a More Regulated, Prepared, Supported Client
                        </h3>
                        <p className="text-mist-700 leading-relaxed">
                          We maintain your therapeutic or retreat frame. We do not send clinical notes unless requested.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 24-Hour On-Call Support Section */}
          <section className="mb-24">
            <div className="max-w-4xl mx-auto">
              <div className="bg-gradient-to-br from-slate-50 to-gray-100 rounded-3xl shadow-lg border-2 border-slate-300 p-8 md:p-12">
                <div className="flex items-center justify-center mb-6">
                  <div className="bg-slate-600 w-14 h-14 rounded-full flex items-center justify-center mr-4">
                    <Phone className="text-white" size={28} />
                  </div>
                  <h2 className="text-3xl md:text-4xl font-serif font-light text-slate-800">
                    24-Hour On-Call Support
                  </h2>
                </div>

                <p className="text-slate-700 text-center mb-8 text-lg max-w-2xl mx-auto">
                  Optional add-on service providing comprehensive support for your clients during critical integration periods.
                </p>

                <div className="grid md:grid-cols-2 gap-6 mb-8">
                  <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200">
                    <h3 className="font-bold text-slate-800 mb-4 text-center text-xl">Standby Fee</h3>
                    <div className="text-center mb-4">
                      <div className="text-4xl font-bold text-slate-700 mb-2">$75</div>
                      <p className="text-slate-600">AUD per night (if not used)</p>
                    </div>
                    <p className="text-sm text-slate-600 text-center">
                      Overnight standby availability for peace of mind
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200">
                    <h3 className="font-bold text-slate-800 mb-4 text-center text-xl">Active Support</h3>
                    <div className="text-center mb-4">
                      <div className="text-4xl font-bold text-slate-700 mb-2">$100</div>
                      <p className="text-slate-600">AUD per hour per client</p>
                    </div>
                    <p className="text-sm text-slate-600 text-center">
                      When support is activated and utilized
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200 mb-8">
                  <h3 className="font-semibold text-slate-800 mb-6 text-xl">Service Includes:</h3>
                  <ul className="space-y-3">
                    <li className="flex items-start">
                      <Check className="text-slate-600 mr-3 flex-shrink-0 mt-1" size={20} />
                      <span className="text-slate-700">One-on-one phone support with trained facilitators</span>
                    </li>
                    <li className="flex items-start">
                      <Check className="text-slate-600 mr-3 flex-shrink-0 mt-1" size={20} />
                      <span className="text-slate-700">Risk escalation protocols when needed</span>
                    </li>
                    <li className="flex items-start">
                      <Check className="text-slate-600 mr-3 flex-shrink-0 mt-1" size={20} />
                      <span className="text-slate-700">Next-day report to clinic if required</span>
                    </li>
                    <li className="flex items-start">
                      <Check className="text-slate-600 mr-3 flex-shrink-0 mt-1" size={20} />
                      <span className="text-slate-700">Professional support during critical integration periods</span>
                    </li>
                  </ul>
                </div>

                <button
                  onClick={() => setShowOnCallEnquiryForm(true)}
                  className="w-full bg-slate-700 text-white py-4 rounded-full hover:bg-slate-800 transition-colors font-semibold shadow-md text-lg"
                >
                  Enquire About On-Call Service
                </button>
              </div>
            </div>
          </section>

          {/* CTA Section */}
          <div className="bg-gradient-to-br from-eucalyptus-600 to-teal-600 rounded-3xl p-10 md:p-14 text-center text-white shadow-lg">
            <h2 className="font-serif text-3xl md:text-4xl font-light mb-6">
              Ready to Partner With Us?
            </h2>
            <p className="text-lg text-eucalyptus-50 mb-8 max-w-2xl mx-auto">
              Let's discuss how MindAtlas can support your clients and strengthen your outcomes.
            </p>
            <button
              onClick={() => onNavigate('ask-question')}
              className="inline-flex items-center gap-2 bg-white text-eucalyptus-700 px-8 py-4 rounded-full font-semibold hover:bg-eucalyptus-50 transition-colors duration-200"
            >
              Get in Touch
              <ArrowRight size={20} />
            </button>
          </div>
        </div>
      </div>

      <ClinicOnCallEnquiryForm
        isOpen={showOnCallEnquiryForm}
        onClose={() => setShowOnCallEnquiryForm(false)}
      />
    </div>
  );
}
