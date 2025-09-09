import styles from './navbar.module.css'
import React, { useState, useRef, useEffect, useContext } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { CiSearch } from 'react-icons/ci'
import debounce from "debounce";
import Cookies from "js-cookie";
import { fetchData } from '../../services';
import ViewMore from '../ViewMore/ViewMore';
import { toast } from "react-toastify";
import { Context } from '../../context/Context';
import { IoIosLogOut } from "react-icons/io";


const Navbar = () => {
    const [showResults, setShowResults] = useState(false)
    const [filteredUsers, setFilteredUsers] = useState([])
    const [totalUsersCount, setTotalUsersCount] = useState(0);
    const [isViewMoreLoad, setIsViewMoreLoad] = useState(false);
    const [token, setToken] = useState(Cookies.get("token"))
    const [searchInput, setSearchInput] = useState("");
    const [userCount, setUserCount] = useState(8);
    const [userData, setUserData] = useState({});
    const location = useLocation()
    const numb_of_notifications = 7
    const searchRef = useRef(null)
    const { user, setUser } = useContext(Context);
    // Navbar Menu Icons

    const navigate = useNavigate();

    const icons = [
        { id: 1, path: '/', normal: '/images/nav_home_normal.svg', bold: '/images/nav_home_selected.svg', alt: 'Home Nav Icon' },
        { id: 2, path: '/admin-dashboard', normal: '/images/nav_dashboard_normal.svg', bold: '/images/nav_dashboard_selected.svg', alt: 'Admin Dashboard Nav Icon' },
        { id: 3, path: '/notifications', normal: '/images/nav_notifications_normal.svg', bold: '/images/nav_notifications_selected.svg', alt: 'Notifications Nav Icon' },
        // { id: 4, path: '/messaging', normal: '/images/nav_chat_normal.svg', bold: '/images/nav_chat_selected.svg', alt: 'Chat Nav Icon' },
        { id: 5, path: '/profile/my-profile', normal: '/images/nav_profile_normal.svg', bold: '/images/nav_profile_selected.svg', alt: 'Profile Nav Icon' }
    ]

    const logout = () => {
        Cookies.remove('token')
        Cookies.remove('role')
        localStorage.removeItem('likesData');
        return navigate('/login')
    }

    const handleShowResults = () => {
        setShowResults(true)
    }

    // Search fetch function
    async function searchUser(input) {

        const resData = await fetchData(
            `api/users/searchUsers?searchText=${input}&count=8`,
            "GET",
            "",
            token
        );

        if (!resData.error) {
            setFilteredUsers(resData.users);
            setTotalUsersCount(resData.count);
        } else {
            toast.error(resData.error);
        }
        setUserCount(8);
    }

    // It is necessary to debounce function
    const debouncedSearchUser = debounce((input) => {
        searchUser(input);
    }, 500);

    // Handle search input
    function handleSearch(e) {
        const input = e?.target?.value.trim();

        setSearchInput(input);
        if (input !== "") {
            debouncedSearchUser(input);
            setShowResults(true)
        } else {
            setFilteredUsers([])
            setShowResults(false)
        }
        setUserCount(8);

        return;
    }

    // View more function
    async function viewMore() {
        setIsViewMoreLoad(true);

        const resData = await fetchData(`api/users/searchUsers?searchText=${searchInput}&count=4&start=${userCount}`, "GET", "", token);
        if (resData) {
            setFilteredUsers((prevUsers) => [...prevUsers, ...resData.users]);
            setUserCount((prev) => prev + 4);
        }
        setIsViewMoreLoad(false);
    }

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setShowResults(false);
            }
        }

        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        }
    }, [])

    async function getMe() {
        const resData = await fetchData("api/users/me", "GET", "", token);

        if (!resData.error) {
            setUserData(resData);
        } else {
            toast.error(resData.error);
        }
    }
    useEffect(() => {
        getMe();

    }, []);
    useEffect(() => {
        setUserData(prev => ({ ...prev, user: { profileImg: user.profileImg } }));
    }, [user]);

    async function resetNotificationCount() {
        const resData = await fetchData("api/notifications/resetIsNew", "PATCH", "", token);
        if (!resData.error) {
            setUserData(prev => ({ ...prev, notificationCount: 0 }));
        }

    }
    function scrollUp() {
        window.scrollTo({
            top: 0,
            behavior: "smooth",
          });
    }

    function handleIconClick(icon) {
        if (icon.path === "/notifications" && userData?.notificationCount > 0) {
            resetNotificationCount();
        } 
        
        return
    }

    return (
        <div className={styles.navbar}>
            <div className={`${styles.nav_content} container`}>
                <div onClick={scrollUp} className={styles.logo}>
                    <Link to='/'>
                        <img src='/images/text_logo.png' alt='Navbar Text Logo' />
                    </Link>
                </div>
                <div className={`${styles.icon_menu} ${showResults ? styles.active : ''}`}>
                    <ul>
                        {
                            icons.map(icon => (
                                <li
                                    onClick={scrollUp}
                                    style={icon.path === '/admin-dashboard' ? Cookies.get("role") !== "admin" ? { display: "none" } : {} : {}}
                                    key={icon.id}>
                                    <NavLink to={icon.path}>
                                        <img

                                            src={location.pathname === icon.path ? icon.bold : icon.normal}
                                            alt={icon.alt}
                                            // onClick={icon.path === "/notifications" && userData?.notificationCount > 0 ? resetNotificationCount :icon.path==="/profile/my-profile" ? scrollUp :undefined}
                                            onClick={()=>handleIconClick(icon)}
                                        />

                                        {(icon.path === "/notifications") && (
                                            userData?.notificationCount > 0 && (
                                                <span className={styles.notifications}>
                                                    {userData?.notificationCount > 9 ? "9+" : userData?.notificationCount}
                                                </span>)
                                        )}

                                        {(icon.path === "/messaging") && (
                                            <span className={styles.notifications}>
                                                {numb_of_notifications > 9 ? "9+" : numb_of_notifications}
                                            </span>
                                        )}
                                    </NavLink>
                                </li>
                            ))
                        }
                    </ul>
                </div>
                <div className={styles.search}>
                    <div className={`${styles.search_input} ${showResults ? styles.active : ''}`} ref={searchRef}>
                        <input
                            type='text'
                            placeholder='Search...'
                            onFocus={handleShowResults}
                            // onChange={(e) => setSearchQuery(e.target.value)}
                            onChange={handleSearch}
                            value={searchInput}
                        />
                        <div className={styles.search_icon} onClick={handleShowResults}>
                            <CiSearch />
                        </div>

                        {showResults && filteredUsers.length > 0 && (
                            <div className={styles.search_results}>
                                {filteredUsers.map(user => (
                                    <Link onClick={() => (setShowResults(false), setSearchInput(""), setFilteredUsers([]))} to={"/profile/user/" + user?._id} key={user._id}>
                                        <div className={styles.result_item}>
                                            <div className={styles.item_img}>
                                                <img src={user?.profileImg ? `${import.meta.env.VITE_BASE_URL}${user?.profileImg}` : "/images/default.webp"} alt="user_profile_Photo" />
                                            </div>
                                            <p className={styles.item_text}>{`${user?.name} ${user?.surname}`}<span>•</span> <span>{user?.roles}</span></p>
                                        </div>
                                    </Link>
                                ))}
                                {totalUsersCount > filteredUsers.length && <ViewMore onClick={viewMore} isViewMoreLoad={isViewMoreLoad} />}
                            </div>
                        )}
                    </div>
                    <div style={{ pointerEvents: `${userData?.user?._id ? "all" : "none"}` }} className={styles.profile_photo}>
                        <Link to="/profile/my-profile">
                            <img src={userData?.user?.profileImg ? `${import.meta.env.VITE_BASE_URL}${userData?.user?.profileImg}` : '/images/default.webp'} alt='profile_photo' />
                        </Link>
                    </div>

                    <IoIosLogOut onClick={logout} style={{ width: '30px', height: '30px', color: '#d11a2a', cursor: 'pointer' }} />

                </div>
            </div>
        </div>
    )
}

export default Navbar
