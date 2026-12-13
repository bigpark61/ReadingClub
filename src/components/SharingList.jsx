import SharingCard from './SharingCard';

const SharingList = ({ sharings, activeKeyword, onKeywordSelect }) => (
  <div className="card-grid">
    {sharings.map((sharing) => (
      <SharingCard key={sharing.id} sharing={sharing} activeKeyword={activeKeyword} onKeywordSelect={onKeywordSelect} />
    ))}
  </div>
);

export default SharingList;
