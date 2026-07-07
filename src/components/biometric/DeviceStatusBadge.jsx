import styles from "./DeviceStatusBadge.module.css";

const DeviceStatusBadge = ({ online }) => (
  <span className={styles.badge}>
    <span
      className={`${styles.dot} ${online ? styles.online : styles.offline}`}
    />
    {online ? "Online" : "Offline"}
  </span>
);

export default DeviceStatusBadge;
