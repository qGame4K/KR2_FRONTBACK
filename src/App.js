import React, { useState, useEffect } from 'react';
import api from './api';

function App() {
    const [user, setUser] = useState(null);
    const [products, setProducts] = useState([]);
    const [allUsers, setAllUsers] = useState([]); // Список для админа
    const [isRegister, setIsRegister] = useState(false);
    const [authData, setAuthData] = useState({ email: '', password: '', role: 'user' });
    const [prodName, setProdName] = useState('');

    useEffect(() => {
        if (localStorage.getItem('accessToken')) checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const res = await api.get('/auth/me');
            setUser(res.data);
            loadProducts();
            // Если зашел админ — сразу грузим список юзеров
            if (res.data.role === 'admin') loadUsers();
        } catch (e) { setUser(null); }
    };

    const loadProducts = async () => {
        const res = await api.get('/products');
        setProducts(res.data);
    };

    const loadUsers = async () => {
        try {
            const res = await api.get('/users');
            setAllUsers(res.data);
        } catch (e) { console.error("Ошибка загрузки юзеров"); }
    };

    const deleteUser = async (id) => {
        await api.delete(`/users/${id}`);
        loadUsers(); // Обновляем список
    };

    const handleAuth = async (e) => {
        e.preventDefault();
        const path = isRegister ? '/auth/register' : '/auth/login';
        try {
            const res = await api.post(path, authData);
            if (isRegister) { setIsRegister(false); alert("Готово!"); }
            else {
                localStorage.setItem('accessToken', res.data.accessToken);
                localStorage.setItem('refreshToken', res.data.refreshToken);
                checkAuth();
            }
        } catch (err) { alert("Ошибка!"); }
    };

    if (!user) return (
        <div style={{padding: '20px'}}>
            <h2>{isRegister ? 'Регистрация' : 'Вход'}</h2>
            <form onSubmit={handleAuth}>
                <input placeholder="Email" onChange={e => setAuthData({...authData, email: e.target.value})} />
                <input type="password" placeholder="Pass" onChange={e => setAuthData({...authData, password: e.target.value})} />
                {isRegister && (
                    <select onChange={e => setAuthData({...authData, role: e.target.value})}>
                        <option value="user">User</option>
                        <option value="seller">Seller</option>
                        <option value="admin">Admin</option>
                    </select>
                )}
                <button type="submit">ОК</button>
            </form>
            <button onClick={() => setIsRegister(!isRegister)}>Сменить форму</button>
        </div>
    );

    return (
        <div style={{padding: '20px'}}>
            <h1>Вы: {user.email} ({user.role})</h1>
            <button onClick={() => { localStorage.clear(); window.location.reload(); }}>Выход</button>
            <hr/>

            {/* БЛОК ПРОДАВЦА */}
            {user.role === 'seller' && (
                <div>
                    <h3>Добавить товар</h3>
                    <input value={prodName} onChange={e => setProdName(e.target.value)} />
                    <button onClick={async () => { await api.post('/products', {name: prodName}); setProdName(''); loadProducts(); }}>Создать</button>
                </div>
            )}

            {/* СПИСОК ТОВАРОВ */}
            <h3>Товары</h3>
            <ul>
                {products.map(p => (
                    <li key={p.id}>
                        {p.name} {user.role === 'admin' && <button onClick={async () => { await api.delete(`/products/${p.id}`); loadProducts(); }}>Удалить</button>}
                    </li>
                ))}
            </ul>

            {/* БЛОК АДМИНА (УПРАВЛЕНИЕ ПОЛЬЗОВАТЕЛЯМИ) */}
            {user.role === 'admin' && (
                <div style={{marginTop: '30px', border: '2px solid red', padding: '15px'}}>
                    <h3 style={{color: 'red'}}>Панель Администратора: Пользователи</h3>
                    <table border="1" width="100%">
                        <thead>
                            <tr>
                                <th>Email</th>
                                <th>Роль</th>
                                <th>Действие</th>
                            </tr>
                        </thead>
                        <tbody>
                            {allUsers.map(u => (
                                <tr key={u.id}>
                                    <td>{u.email}</td>
                                    <td>{u.role}</td>
                                    <td>
                                        {u.id !== user.id ? (
                                            <button onClick={() => deleteUser(u.id)}>Заблокировать</button>
                                        ) : "Вы"}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default App;