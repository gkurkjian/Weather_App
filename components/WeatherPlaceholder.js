import { Card, Col, Placeholder, Row } from 'react-bootstrap';

const Block = ({ lines }) => (
  <Card className="glass h-100">
    <Placeholder as={Card.Body} animation="glow">
      {lines.map((size, index) => (
        <Placeholder key={index} xs={size} className="d-block mb-3 rounded" size="lg" />
      ))}
    </Placeholder>
  </Card>
);

export default function WeatherPlaceholder() {
  return (
    <div role="status">
      <span className="visually-hidden">Loading weather…</span>
      <Row className="g-3" aria-hidden="true">
        <Col lg={4}>
          <Block lines={[8, 5, 10, 6, 12, 12]} />
        </Col>
        <Col lg={8}>
          <Block lines={[3, 12, 12, 4, 12, 12]} />
        </Col>
      </Row>
    </div>
  );
}
