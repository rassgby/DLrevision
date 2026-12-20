import ProgrammeGrid from "@/components/ProgrammeGrid";

export default function Home() {
  return (
    <main className="wrap ph">
      <h1>Deep learning, des fondements mathématiques aux architectures modernes</h1>
      <p>
        Les sept séances du polycopié, d’environ deux heures chacune, découpées en leçons courtes : un schéma qui bouge, une
        explication par étape, des questions pour vérifier. Plus des défis et un bac à sable.
      </p>
      <ProgrammeGrid />
      <p className="credit">
        D’après le polycopié du Dr Moustapha Mbaye, École Supérieure Polytechnique (UCAD), année 2026-2027, qui adapte lui-même la
        Deep Learning Specialization de DeepLearning.AI. Prototype non officiel.
      </p>
    </main>
  );
}
