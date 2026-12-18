/**
 * Separatore tra l'ultima sezione scura e il footer: un'ondina bianca tratteggiata che scorre.
 * Il fondo è inchiostro, come le due sezioni che divide.
 */
export function OndaTratteggiata() {
  return (
    <div className="onda-tratteggiata" aria-hidden="true">
      <svg viewBox="0 0 2000 24" preserveAspectRatio="none">
        <path
          className="onda-tratteggiata-linea"
          d="M0 12 Q25 2 50 12 T100 12 T150 12 T200 12 T250 12 T300 12 T350 12 T400 12 T450 12 T500 12 T550 12 T600 12 T650 12 T700 12 T750 12 T800 12 T850 12 T900 12 T950 12 T1000 12 T1050 12 T1100 12 T1150 12 T1200 12 T1250 12 T1300 12 T1350 12 T1400 12 T1450 12 T1500 12 T1550 12 T1600 12 T1650 12 T1700 12 T1750 12 T1800 12 T1850 12 T1900 12 T1950 12 T2000 12"
        />
      </svg>
    </div>
  );
}
