import { Brain, Heart, Sparkles, Users, Home, Zap, Moon, BookOpen } from 'lucide-react';
import { BackButton } from '../components/BackButton';
import { DailyPromptInput } from '../components/DailyPromptInput';

interface DailyPromptsPageProps {
  onNavigate: (page: string) => void;
}

export function DailyPromptsPage({ onNavigate }: DailyPromptsPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-sand-50 via-white to-eucalyptus-50/20 relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.03]">
        <div className="absolute top-20 left-10 w-72 h-72 bg-eucalyptus-400 rounded-full blur-3xl"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-sand-300 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-1/2 w-80 h-80 bg-amber-300 rounded-full blur-3xl"></div>
      </div>

      <div className="relative">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <BackButton onNavigate={onNavigate} />
          <div className="text-center mb-20">
            <div className="inline-flex items-center justify-center mb-8">
              <BookOpen className="w-12 h-12 text-eucalyptus-600" strokeWidth={1.5} />
            </div>
            <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-light text-forest-900 mb-10 leading-tight tracking-tight">
              Daily Prompts
            </h1>
            <div className="h-px w-24 bg-gradient-to-r from-transparent via-eucalyptus-300 to-transparent mx-auto mb-10"></div>
            <p className="text-xl text-mist-700 max-w-3xl mx-auto leading-relaxed">
              A weekly guide to support your ongoing integration journey through daily reflection.
            </p>
          </div>

          <div className="space-y-16">
            <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-sand-200/50">
              <p className="text-lg text-mist-700 leading-relaxed mb-4">
                These prompts are designed to offer <span className="font-medium text-forest-800">choice</span>. You don't have to answer all five every day; you can pick the one that feels most "spacious" or safe for you in the moment.
              </p>
              <p className="text-lg font-medium text-forest-800 leading-relaxed">
                Here is your weekly guide, with 35 prompts in total.
              </p>
            </div>

            <section>
              <div className="flex items-center mb-6">
                <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                  <Brain className="text-blue-700" size={24} strokeWidth={1.5} />
                </div>
                <div className="flex-1">
                  <h2 className="font-serif text-2xl md:text-3xl font-medium text-forest-900 tracking-tight">
                    Monday: The Mind
                  </h2>
                  <p className="text-sm text-mist-600 italic">
                    Narrative & Cognitive Safety
                  </p>
                </div>
              </div>
              <div className="h-px w-16 bg-gradient-to-r from-transparent via-blue-300 to-transparent mb-8"></div>

              <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 md:p-10 shadow-sm border border-sand-200/50">
                <p className="text-sm text-mist-600 mb-6 italic">
                  Focus: Watching thoughts without becoming them.
                </p>
                <div className="space-y-4">
                  <DailyPromptInput
                    dayOfWeek="Monday"
                    category="Mind"
                    promptText="What is the 'loudest' thought I've had today, and can I acknowledge it without needing to believe it?"
                    borderColor="border-blue-400"
                    bgColor="bg-blue-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Monday"
                    category="Mind"
                    promptText="If my mind were a sky, what kind of clouds (thoughts) are passing through right now?"
                    borderColor="border-blue-400"
                    bgColor="bg-blue-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Monday"
                    category="Mind"
                    promptText="What is one thing I am proud of my brain for handling today?"
                    borderColor="border-blue-400"
                    bgColor="bg-blue-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Monday"
                    category="Mind"
                    promptText="Is there a 'should' I am holding onto that I can give myself permission to set down for an hour?"
                    borderColor="border-blue-400"
                    bgColor="bg-blue-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Monday"
                    category="Mind"
                    promptText="Write down one truth about your current life that your 'anxious mind' tends to overlook."
                    borderColor="border-blue-400"
                    bgColor="bg-blue-50/30"
                  />
                </div>
              </div>
            </section>

            <section>
              <div className="flex items-center mb-6">
                <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                  <Sparkles className="text-green-700" size={24} strokeWidth={1.5} />
                </div>
                <div className="flex-1">
                  <h2 className="font-serif text-2xl md:text-3xl font-medium text-forest-900 tracking-tight">
                    Tuesday: The Body
                  </h2>
                  <p className="text-sm text-mist-600 italic">
                    Somatic Grounding
                  </p>
                </div>
              </div>
              <div className="h-px w-16 bg-gradient-to-r from-transparent via-green-300 to-transparent mb-8"></div>

              <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 md:p-10 shadow-sm border border-sand-200/50">
                <p className="text-sm text-mist-600 mb-6 italic">
                  Focus: Safety in the "here and now."
                </p>
                <div className="space-y-4">
                  <DailyPromptInput
                    dayOfWeek="Tuesday"
                    category="Body"
                    promptText="As I sit here, what are the three most distinct points of contact between my body and the surface beneath me?"
                    borderColor="border-green-400"
                    bgColor="bg-green-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Tuesday"
                    category="Body"
                    promptText="If my breath had a color right now, what color would it be as it enters and leaves my body?"
                    borderColor="border-green-400"
                    bgColor="bg-green-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Tuesday"
                    category="Body"
                    promptText="Which part of my body feels the most 'solid' or 'reliable' today (e.g., feet, spine, hands)?"
                    borderColor="border-green-400"
                    bgColor="bg-green-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Tuesday"
                    category="Body"
                    promptText="What is one physical sensation I am noticing that is actually pleasant or neutral?"
                    borderColor="border-green-400"
                    bgColor="bg-green-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Tuesday"
                    category="Body"
                    promptText="If I could offer my body one word of gratitude for its hard work, what would that word be?"
                    borderColor="border-green-400"
                    bgColor="bg-green-50/30"
                  />
                </div>
              </div>
            </section>

            <section>
              <div className="flex items-center mb-6">
                <div className="bg-amber-100 w-12 h-12 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                  <Heart className="text-amber-700" size={24} strokeWidth={1.5} />
                </div>
                <div className="flex-1">
                  <h2 className="font-serif text-2xl md:text-3xl font-medium text-forest-900 tracking-tight">
                    Wednesday: Spirit & Inner Essence
                  </h2>
                  <p className="text-sm text-mist-600 italic">
                    The "Self"
                  </p>
                </div>
              </div>
              <div className="h-px w-16 bg-gradient-to-r from-transparent via-amber-300 to-transparent mb-8"></div>

              <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 md:p-10 shadow-sm border border-sand-200/50">
                <p className="text-sm text-mist-600 mb-6 italic">
                  Focus: Connecting to your core beyond your history.
                </p>
                <div className="space-y-4">
                  <DailyPromptInput
                    dayOfWeek="Wednesday"
                    category="Spirit"
                    promptText="What is a quality I possess that trauma hasn't been able to take away (e.g., humor, curiosity, resilience)?"
                    borderColor="border-amber-400"
                    bgColor="bg-amber-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Wednesday"
                    category="Spirit"
                    promptText="When did I feel a small 'glimmer' of peace or interest today?"
                    borderColor="border-amber-400"
                    bgColor="bg-amber-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Wednesday"
                    category="Spirit"
                    promptText="If my 'Inner Wise Self' were sitting across from me, what gentle advice would they give?"
                    borderColor="border-amber-400"
                    bgColor="bg-amber-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Wednesday"
                    category="Spirit"
                    promptText="What does 'spirituality' or 'inner connection' feel like to me when I am not in a rush?"
                    borderColor="border-amber-400"
                    bgColor="bg-amber-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Wednesday"
                    category="Spirit"
                    promptText="What is a small way I can honor my inner light this evening?"
                    borderColor="border-amber-400"
                    bgColor="bg-amber-50/30"
                  />
                </div>
              </div>
            </section>

            <section>
              <div className="flex items-center mb-6">
                <div className="bg-rose-100 w-12 h-12 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                  <Users className="text-rose-700" size={24} strokeWidth={1.5} />
                </div>
                <div className="flex-1">
                  <h2 className="font-serif text-2xl md:text-3xl font-medium text-forest-900 tracking-tight">
                    Thursday: Community & Relational
                  </h2>
                  <p className="text-sm text-mist-600 italic">
                    Connection
                  </p>
                </div>
              </div>
              <div className="h-px w-16 bg-gradient-to-r from-transparent via-rose-300 to-transparent mb-8"></div>

              <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 md:p-10 shadow-sm border border-sand-200/50">
                <p className="text-sm text-mist-600 mb-6 italic">
                  Focus: Healthy attachment and support.
                </p>
                <div className="space-y-4">
                  <DailyPromptInput
                    dayOfWeek="Thursday"
                    category="Relationships"
                    promptText="Who is one person (living, ancestor, or even a fictional character) who represents safety to me?"
                    borderColor="border-rose-400"
                    bgColor="bg-rose-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Thursday"
                    category="Relationships"
                    promptText="What is a boundary I set today (or want to set) that protects my energy?"
                    borderColor="border-rose-400"
                    bgColor="bg-rose-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Thursday"
                    category="Relationships"
                    promptText="In what way did I allow myself to be seen or supported by another person today?"
                    borderColor="border-rose-400"
                    bgColor="bg-rose-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Thursday"
                    category="Relationships"
                    promptText="If I were to reach out for a 'micro-connection' (a text, a wave, a smile), who would feel safest to receive it?"
                    borderColor="border-rose-400"
                    bgColor="bg-rose-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Thursday"
                    category="Relationships"
                    promptText="How does my body feel when I think about a community where I truly belong?"
                    borderColor="border-rose-400"
                    bgColor="bg-rose-50/30"
                  />
                </div>
              </div>
            </section>

            <section>
              <div className="flex items-center mb-6">
                <div className="bg-teal-100 w-12 h-12 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                  <Home className="text-teal-700" size={24} strokeWidth={1.5} />
                </div>
                <div className="flex-1">
                  <h2 className="font-serif text-2xl md:text-3xl font-medium text-forest-900 tracking-tight">
                    Friday: Physical & Environmental
                  </h2>
                  <p className="text-sm text-mist-600 italic">
                    The Container
                  </p>
                </div>
              </div>
              <div className="h-px w-16 bg-gradient-to-r from-transparent via-teal-300 to-transparent mb-8"></div>

              <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 md:p-10 shadow-sm border border-sand-200/50">
                <p className="text-sm text-mist-600 mb-6 italic">
                  Focus: Your physical surroundings and "holding" space.
                </p>
                <div className="space-y-4">
                  <DailyPromptInput
                    dayOfWeek="Friday"
                    category="Lifestyle"
                    promptText="What is one thing in my immediate environment that reminds me I am in the present year and safe?"
                    borderColor="border-teal-400"
                    bgColor="bg-teal-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Friday"
                    category="Lifestyle"
                    promptText="How can I shift my physical space tonight to make it 10% more 'nourishing' (e.g., a blanket, a candle, tidying a corner)?"
                    borderColor="border-teal-400"
                    bgColor="bg-teal-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Friday"
                    category="Lifestyle"
                    promptText="What sound in my environment right now is the most grounding?"
                    borderColor="border-teal-400"
                    bgColor="bg-teal-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Friday"
                    category="Lifestyle"
                    promptText="If this room could speak, what is one 'current safety' it would confirm for me?"
                    borderColor="border-teal-400"
                    bgColor="bg-teal-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Friday"
                    category="Lifestyle"
                    promptText="What is my favourite 'sensory anchor' in my home (a specific texture, smell, or view)?"
                    borderColor="border-teal-400"
                    bgColor="bg-teal-50/30"
                  />
                </div>
              </div>
            </section>

            <section>
              <div className="flex items-center mb-6">
                <div className="bg-orange-100 w-12 h-12 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                  <Zap className="text-orange-700" size={24} strokeWidth={1.5} />
                </div>
                <div className="flex-1">
                  <h2 className="font-serif text-2xl md:text-3xl font-medium text-forest-900 tracking-tight">
                    Saturday: Autonomy & Choice
                  </h2>
                  <p className="text-sm text-mist-600 italic">
                    Empowerment
                  </p>
                </div>
              </div>
              <div className="h-px w-16 bg-gradient-to-r from-transparent via-orange-300 to-transparent mb-8"></div>

              <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 md:p-10 shadow-sm border border-sand-200/50">
                <p className="text-sm text-mist-600 mb-6 italic">
                  Focus: Reclaiming the power of "I choose."
                </p>
                <div className="space-y-4">
                  <DailyPromptInput
                    dayOfWeek="Saturday"
                    category="Lifestyle"
                    promptText="What was the most empowering 'No' or 'Yes' I said today?"
                    borderColor="border-orange-400"
                    bgColor="bg-orange-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Saturday"
                    category="Lifestyle"
                    promptText="What is one small way I can exercise my 'agency' (the power to choose) right now?"
                    borderColor="border-orange-400"
                    bgColor="bg-orange-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Saturday"
                    category="Lifestyle"
                    promptText="How does it feel to realise that I am the one in charge of this pen/keyboard right now?"
                    borderColor="border-orange-400"
                    bgColor="bg-orange-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Saturday"
                    category="Lifestyle"
                    promptText="What is a 'win' I had this week that was a direct result of my own decision-making?"
                    borderColor="border-orange-400"
                    bgColor="bg-orange-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Saturday"
                    category="Lifestyle"
                    promptText="If I could design a 'perfectly safe hour,' what choices would I make during that time?"
                    borderColor="border-orange-400"
                    bgColor="bg-orange-50/30"
                  />
                </div>
              </div>
            </section>

            <section>
              <div className="flex items-center mb-6">
                <div className="bg-slate-100 w-12 h-12 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                  <Moon className="text-slate-700" size={24} strokeWidth={1.5} />
                </div>
                <div className="flex-1">
                  <h2 className="font-serif text-2xl md:text-3xl font-medium text-forest-900 tracking-tight">
                    Sunday: Rest & Restoration
                  </h2>
                  <p className="text-sm text-mist-600 italic">
                    The Nervous System
                  </p>
                </div>
              </div>
              <div className="h-px w-16 bg-gradient-to-r from-transparent via-slate-300 to-transparent mb-8"></div>

              <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 md:p-10 shadow-sm border border-sand-200/50">
                <p className="text-sm text-mist-600 mb-6 italic">
                  Focus: Moving from "survival mode" to "living mode."
                </p>
                <div className="space-y-4">
                  <DailyPromptInput
                    dayOfWeek="Sunday"
                    category="Lifestyle"
                    promptText="What does 'rest' actually look like for my nervous system (is it silence, music, or movement)?"
                    borderColor="border-slate-400"
                    bgColor="bg-slate-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Sunday"
                    category="Lifestyle"
                    promptText="If I were to stop 'performing' or 'doing' for 15 minutes, what would I feel?"
                    borderColor="border-slate-400"
                    bgColor="bg-slate-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Sunday"
                    category="Lifestyle"
                    promptText="How can I show my nervous system that the 'threat' is not in this room right now?"
                    borderColor="border-slate-400"
                    bgColor="bg-slate-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Sunday"
                    category="Lifestyle"
                    promptText="What is one way I can be a 'kind landlord' to my body tonight?"
                    borderColor="border-slate-400"
                    bgColor="bg-slate-50/30"
                  />
                  <DailyPromptInput
                    dayOfWeek="Sunday"
                    category="Lifestyle"
                    promptText="What is my 'weather report' for the week ahead—what do I need to stay balanced?"
                    borderColor="border-slate-400"
                    bgColor="bg-slate-50/30"
                  />
                </div>
              </div>
            </section>

            <div className="bg-gradient-to-br from-eucalyptus-50 to-sand-50 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-eucalyptus-100">
              <h2 className="font-serif text-2xl md:text-3xl font-medium text-forest-900 mb-6">
                Guidelines for Person-Centred Journaling
              </h2>
              <div className="space-y-6">
                <div>
                  <p className="font-medium text-forest-800 mb-2 text-lg">The "Pass" Option:</p>
                  <p className="text-mist-700 leading-relaxed">If a prompt feels "too much," skip it. That is you practicing autonomy.</p>
                </div>
                <div>
                  <p className="font-medium text-forest-800 mb-2 text-lg">The "Pendulation" Technique:</p>
                  <p className="text-mist-700 leading-relaxed">If you write about something heavy, immediately follow it by writing about something that makes you feel safe/grounded.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
