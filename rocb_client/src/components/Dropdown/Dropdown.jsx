import { useState } from "react";
import styles from "./dropdown.module.css";

const Dropdown = ({ placeholder,setSelectedOption ,selectedOption }) => {
  const [isOpen, setIsOpen] = useState(false);
//   const [selectedOption, setSelectedOption] = useState(null);
  let options = ["Center1", "Center2", "Center3", "Center4", "Center5", "Center6"];
  const toggleDropdown = () => setIsOpen(!isOpen);

  const handleOptionClick = (option) => {
    setSelectedOption(option);
    setIsOpen(false);
  };

  return (
    <div className={styles.dropdown}>
      <div className={styles.dropdownHeader} onClick={toggleDropdown}>
        {selectedOption || placeholder}
        <span className={`${styles.dropdownIcon} ${isOpen ? styles.open : ""}`}>
         <img src="./images/dropdown_icon.svg" alt="" />
        </span>
      </div>
      {isOpen && (
        <div className={styles.dropdownList}>
          {options.map((option, index) => (
            <div
              key={index}
              className={styles.dropdownItem}
              onClick={() => handleOptionClick(option)}
            >
              {option}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dropdown;
