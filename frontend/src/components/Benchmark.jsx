import { benchmark } from '../content/projects';

const percent = value => `${value.toFixed(2)}%`;

export default function Benchmark() {
  return <figure className="benchmark" aria-labelledby="benchmark-title">
    <figcaption>
      <h3 id="benchmark-title">XGBoost benchmark</h3>
      <p>{benchmark.urls.toLocaleString('en-US')} held-out URLs from {benchmark.domains.toLocaleString('en-US')} unseen domains.</p>
    </figcaption>
    <div className="benchmark-legend" aria-hidden="true"><span>Baseline</span><span>Retrained</span></div>
    <div className="metric-list">
      {benchmark.metrics.map(metric => <div className="metric" key={metric.name}>
        <span className="metric-name">{metric.name}</span>
        <span className="sr-only">Baseline {percent(metric.baseline)}. Retrained {percent(metric.retrained)}.</span>
        <div className="metric-bars" aria-hidden="true">
          <div className="metric-row"><span className="metric-track"><span style={{ width: percent(metric.baseline) }} /></span><span>{percent(metric.baseline)}</span></div>
          <div className="metric-row"><span className="metric-track"><span style={{ width: percent(metric.retrained) }} /></span><strong>{percent(metric.retrained)}</strong></div>
        </div>
      </div>)}
    </div>
    <p className="benchmark-note">False positives after retraining: {percent(benchmark.falsePositiveRate)}. These scores describe this test set.</p>
    <a className="text-link" href={benchmark.source} target="_blank" rel="noopener noreferrer">Evaluation data</a>
  </figure>;
}
