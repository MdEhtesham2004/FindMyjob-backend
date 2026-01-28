import { Admin, Resource, ListGuesser, EditGuesser, ShowGuesser } from 'react-admin';
import { dataProvider } from './providers/dataProvider';
import { authProvider } from './providers/authProvider';
import { Dashboard } from './Dashboard';
import { JobList, JobEdit, JobCreate } from './resources/jobs';
import { UserList, UserEdit } from './resources/users';
import { ApplicationList, ApplicationEdit } from './resources/applications';
import { CompanyList, CompanyEdit, CompanyCreate } from './resources/companies';

function App() {
    return (
        <Admin
            dataProvider={dataProvider}
            authProvider={authProvider}
            dashboard={Dashboard}
            title="FindMyJobs Admin"
        >
            <Resource name="jobs" list={JobList} edit={JobEdit} create={JobCreate} />
            <Resource name="users" list={UserList} edit={UserEdit} />
            <Resource name="applications" list={ApplicationList} edit={ApplicationEdit} />
            <Resource name="companies" list={CompanyList} edit={CompanyEdit} create={CompanyCreate} />
        </Admin>
    );
}

export default App;
